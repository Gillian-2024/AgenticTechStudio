'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {plan, Ledger, execute, digest, nowCN} = require('./publishing/season')
const {Browser} = require('./publishing/browser')
const {wait} = require('./publishing/list')
const {timestamp} = require('./schedule')

// Return the first new opportunity, without polling completed or blocked accounts.
function nextWake(jobs,results,now=nowCN()){
  const blocked=new Set(results.filter(r=>['hold','verify','deferred'].includes(r.status)).map(r=>r.platform))
  let next=Infinity
  for(const row of results) {
    if (blocked.has(row.platform)||row.status!=='wait')continue
    const j=jobs.find(x=>x.key===row.key && x.platform===row.platform)
    const opens=timestamp(j.slot)-j.windowMinutes*60000
    next=Math.min(next,Math.max(timestamp(now)+60000,opens))
  }
  return next
}

function load(file) {
  const root=path.dirname(path.resolve(file))
  const config=JSON.parse(fs.readFileSync(file,'utf8'))
  const jobs=plan(config,root)
  const approval=digest(JSON.stringify({config,jobs}))
  return {config,jobs,approval,root}
}

// All platforms share a browser. One job at a time; faults only pause that account.
async function tick(input, ledger, live, factory, sleep=wait) {
  const {config,jobs}=input
  const results=[]
  for(const [k,profile] of Object.entries(config.platforms)){
    const group=jobs.filter(j=>j.platform===k).sort((a,b)=>a.slot.localeCompare(b.slot))
    const browser=factory(profile,group)
    const pause=ledger.path+'.'+ledger.scope(group[0])+'.pause'
    let paused=live && fs.existsSync(pause)
    for(const j of group){
      const result={platform:k,key:j.key,slot:j.slot,status:'deferred'}
      results.push(result)
      if(paused)continue
      browser.old=null
      try {
        for(let attempt=0;;attempt++){
          try {
            result.status=await execute(j,browser,ledger,live)
          } catch(e) {
            // Only a transient failure before reservation may replay the form.
            if (!live || attempt || ledger.get(j)?.pending || !/TimeoutError|ETIMEDOUT/.test(e.name+' '+e.code)) throw e
            await browser.dispose?.()
            await sleep(30000)
            continue
          }
          if(!live || result.status!=='verify' || !ledger.get(j)?.pending || attempt>=2)break
          await sleep(30000)
        }
        if(live && ['verify','hold'].includes(result.status))paused=true
      } catch(e) {
        result.status=ledger.get(j)?.pending?'verify':'hold'
        result.reason=e.name
        console.error(k,j.key,String(e.message).slice(0,140))
        paused=true
      } finally {
        if (browser.old)result.observed={id:browser.old.id,slot:browser.old.slot,status:browser.old.status}
        if(live && paused && (result.status==='hold'||result.reason) && !fs.existsSync(pause)) {
          fs.writeFileSync(pause,JSON.stringify({key:j.key,at:nowCN(),reason:result.reason||'hold'}),{mode:0o600,flag:'wx'})
        }
        await browser.dispose?.()
      }
    }
  }
  return results
}

async function main([file, mode='--plan', token,...rest]){
  if(mode==='--audit-receipts')return require('./publishing/receipts').audit(file,token,...rest)
  assert(file && ['--plan','--audit','--apply','--watch'].includes(mode),
    'Usage: node scripts/publish_season.js season.json [--plan | --audit | --apply SHA256 | --watch SHA256]')
  const input=load(file)
  const {root,config,jobs,approval}=input
  const live=mode==='--apply'||mode==='--watch'
  if(mode==='--plan'){
    console.table(jobs.map(({platform,key,slot,copy,hash})=>({platform,key,slot,title:copy.title,hash})))
    console.log('Plan SHA256',approval)
    return
  }
  if(live)assert.equal(token,approval,'Plan or material changed. Review the new plan.')
  const dir=path.resolve(root,config.stateDir||'.ats-local')
  const ledger=new Ledger(dir)
  const port=config.port
  assert(Number.isInteger(port)&&port>1023&&port<=65535,'Provide a dedicated local Chrome port')
  for(;;){
    const current=load(file)
    assert.equal(current.approval,approval,'Approved plan changed, stopping')
    const results=await once(current,dir,ledger,live,port,mode)
    if(mode!=='--watch')return
    const next=nextWake(jobs,results)
    if(!Number.isFinite(next))return
    console.log('Next window (UTC)',new Date(next).toISOString())
    // Limit each sleep to one day to avoid timer overflow.
    while(Date.now()<next)await wait(Math.min(next-Date.now(),86400000))
  }
}

async function once(input,dir,ledger,live,port,mode){
  const {approval}=input
  const lock=path.join(dir,'runner.lock')
  const fd=fs.openSync(lock,'wx',0o600)
  let chrome
  try {
    fs.writeFileSync(fd,String(process.pid))
    chrome=await require('puppeteer-core').connect({browserURL:'http://127.0.0.1:'+port,defaultViewport:null})
    const results=await tick(input,ledger,live,(profile,group)=>new Browser(chrome,profile,group))
    const report={at:nowCN(),approval,mode,results}
    fs.writeFileSync(path.join(dir,'report-'+Date.now()+'.json'),JSON.stringify(report,null,2),{mode:0o600,flag:'wx'})
    console.table(results.map(({observed,...result})=>result))
    if(results.some(r=>['hold','verify','deferred'].includes(r.status)))process.exitCode=2
    return results
  } finally {
    fs.closeSync(fd)
    fs.unlinkSync(lock)
    chrome?.disconnect()
  }
}
module.exports={load,tick,nextWake}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
