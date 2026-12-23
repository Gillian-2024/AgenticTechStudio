'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {compact,nowCN}=require('./season')
const {portals,inspect,readTime}=require('./list')
const {timestamp}=require('../schedule')

function loadReceipts(dir) {
  const read=name=>JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'))
  const db=read('jobs.json')
  const groups={}
  for(const file of fs.readdirSync(path.join(dir,'receipts')).filter(f=>f.endsWith('.json'))){
    const r=read(path.join('receipts',file))
    const j=db[r.id]
    assert(j && file===r.id+'.json' && Object.hasOwn(portals,j.k),'Unknown receipt')
    for(const field of ['id','hash','k','slot','ep','title','body','platform'])
      assert.equal(r[field],j[field],'Changed receipt binding: '+field)
    timestamp(j.slot)
    const needle=compact(j.k==='wx'?j.body:j.title)
    assert(needle && /^[a-f0-9]{64}$/.test(j.hash) && r.status==='平台已确认' &&
      r.source===portals[j.k][0] && compact(r.evidence).includes(needle) &&
      /定时发布|将于/.test(r.evidence) && readTime(r.evidence)===j.slot,'Invalid previous evidence')
    const jobs=groups[j.k]??=[]
    assert(!jobs.some(x=>x.needle===needle||x.slot===j.slot),'Duplicate receipt')
    jobs.push({key:j.id,needle,slot:j.slot})
  }
  assert(Object.keys(groups).length,'No receipts')
  return groups
}

function reconcile(jobs,view) {
  assert(view.complete && !view.blocked,'Incomplete snapshot')
  return jobs.map(j=>{
    const hits=view.rows.filter(r=>r.key===j.key)
    const row=hits[0]
    const status=hits.length!==1?'unresolved':row.status!=='scheduled'?row.status:
      row.slot!==j.slot?'changed':view.rows.some(r=>r!==row && r.slot===j.slot)?'conflict':'matched'
    return {key:j.key,expected:j.slot,observed:row?.slot,status}
  })
}

// Read-only migration check. No form, ledger or submission adapter is constructed.
async function audit(dir,account,port,report,expected) {
  assert(account?.trim() && Number.isInteger(+port) && +port>1023 && +port<=65535 && report)
  const groups=loadReceipts(dir)
  const count=Object.values(groups).flat().length
  if(expected!==undefined)assert.equal(count,+expected,'Unexpected receipt count')
  const out={at:nowCN(),count,platforms:{}}
  const fd=fs.openSync(report,'wx',0o600)
  let browser
  try {
    browser=await require('puppeteer-core').connect({browserURL:'http://127.0.0.1:'+port,defaultViewport:null})
    for(const [k,jobs] of Object.entries(groups)){
      const page=await browser.newPage()
      try {
        await page.bringToFront()
        await page.goto(portals[k][0],{waitUntil:'domcontentloaded'})
        const view=await inspect(page,k,{}, {account,leadMinutes:1,windowMinutes:2},jobs)
        const results=reconcile(jobs,view)
        const matched=results.filter(r=>r.status==='matched').length
        out.platforms[k]={scanned:view.rows.length,matched,results}
        console.log(k,matched,'/',jobs.length,'scanned',view.rows.length)
        if(matched!==jobs.length)process.exitCode=2
      }catch(e){
        out.platforms[k]={status:'hold'}
        console.error(k,e.message.slice(0,110))
        process.exitCode=2
      }finally{await page.close()}
    }
  }finally{
    browser?.disconnect()
    fs.writeFileSync(fd,JSON.stringify(out,null,2))
    fs.closeSync(fd)
  }
}
module.exports={audit,loadReceipts,reconcile}
