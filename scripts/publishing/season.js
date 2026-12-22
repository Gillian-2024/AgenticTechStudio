'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {createHash, randomUUID} = require('node:crypto')
const {daily, timestamp, decide, runOne} = require('../schedule')

const forms = {
  xhs: require('../publish_xhs'), dy: require('../publish_douyin'),
  bili: require('../publish_bili'), wx: require('../publish_wxchannels')
}
const digest = data => createHash('sha256').update(data).digest('hex')
const nowCN = () => new Date(Date.now()+28800000).toISOString().slice(0,16).replace('T',' ')
const compact = s => s.replace(/[\s\u200b\ufeff]/g, '')

function fingerprint(job) {
  const h = createHash('sha256')
  h.update(JSON.stringify([job.collection, job.copy]))
  for (const name of job.files) {
    const fd = fs.openSync(path.join(job.dir,name),'r')
    const bytes = Buffer.alloc(1024*1024)
    try {
      assert(fs.fstatSync(fd).size>0,'Empty asset')
      const file = createHash('sha256')
      let n
      while ((n=fs.readSync(fd,bytes))>0) file.update(bytes.subarray(0,n))
      h.update(file.digest())
    } finally { fs.closeSync(fd) }
  }
  return h.digest('hex')
}

function plan(config, root) {
  const {season,first,episodes,platforms} = config
  assert(typeof season==='string' && /^[a-zA-Z0-9_-]+$/.test(season) && season && episodes.length>=2)
  const jobs = []
  for (const [platform, profile] of Object.entries(platforms)) {
    const {account,collection,guide,time,final,windowMinutes,leadMinutes} = profile
    assert(Object.hasOwn(forms,platform) && account?.trim())
    assert(platform==='bili' || collection?.trim(), 'Missing approved collection')
    assert(Number.isInteger(leadMinutes) && leadMinutes>0 && Number.isInteger(windowMinutes) && windowMinutes>leadMinutes)
    const slots = daily(first, episodes.map((ep,i)=>i===0?guide:i===episodes.length-1?final:time))
    const keys = new Set(), names = new Set(), times = new Set()
    for (const [index,ep] of episodes.entries()) {
      assert(typeof ep.key==='string' && ep.section?.trim() && /^[\w-]+$/.test(ep.key) && ep.key && !keys.has(ep.key))
      keys.add(ep.key)
      const dir = path.resolve(root,ep.dir || ep.key)
      const files = ['.mp4', ...({bili:['.srt','-cover-43.png','-cover-169.png'],
        wx:['-cover-34.png'],xhs:['-cover-34.png'],dy:['-cover-34.png','-cover-43.png']})[platform]].map(ext=>ep.key+ext)
      const md=path.join(dir,'publish.md')
      const sections=fs.readFileSync(md,'utf8').split(/\n## /).slice(1).filter(b=>b.startsWith(ep.section))
      assert.equal(sections.length,1,'Missing or ambiguous section')
      const copy = forms[platform].parse(md,ep.section)
      assert(copy.title?.trim() && (platform==='bili' ? copy.intro.length && copy.tags.length :
        copy.topics.length && (copy.desc?.trim() || copy.body?.length)), 'Missing platform copy')
      const needle = compact(platform==='wx'?copy.desc:copy.title)
      assert(needle && !names.has(needle),'Duplicate or missing work identity')
      names.add(needle)
      const slot = ep.slots?.[platform] ?? slots[index]
      timestamp(slot)
      assert(!times.has(slot),'Duplicate slot')
      if(index)assert(slot>jobs.at(-1).slot,'Episode order reversed')
      times.add(slot)
      if(ep.originals?.[platform])assert(ep.originals[platform].id && ep.originals[platform].hash,'Missing original binding')
      const job = {key:season+'-'+ep.key, fileKey:ep.key,dir,files,account,platform,collection,
        slot,copy,needle,leadMinutes,windowMinutes, previousId:ep.originals?.[platform]?.id, originalHash:ep.originals?.[platform]?.hash}
      job.hash = fingerprint(job)
      jobs.push(job)
    }
  }
  assert(jobs.length)
  return jobs
}

// One private state directory per deployment. Atomic rename covers both the slot and work.
class Ledger {
  constructor(root) {
    fs.mkdirSync(root,{recursive:true,mode:0o700})
    this.path = path.join(root,'ledger.json')
    this.lock = this.path+'.lock'
  }
  read() {
    return fs.existsSync(this.path) ? JSON.parse(fs.readFileSync(this.path,'utf8')) : {}
  }
  transaction(fn) {
    const fd = fs.openSync(this.lock,'wx',0o600)
    try {
      fs.writeFileSync(fd,String(process.pid))
      const db = this.read()
      const result = fn(db)
      const tmp = this.path+'.'+randomUUID()
      fs.writeFileSync(tmp,JSON.stringify(db,null,2),{mode:0o600,flag:'wx',flush:true})
      fs.renameSync(tmp,this.path)
      return result
    } finally { fs.closeSync(fd); fs.unlinkSync(this.lock) }
  }
  scope(j) { return digest(JSON.stringify([j.platform,j.account])) }
  key(j) { return this.scope(j)+':'+j.key }
  get(j) { return this.read()[this.key(j)] }
  reserve(j,id,version) {
    return this.transaction(db=>{
      const current = db[this.key(j)]
      if (current?.version !== version || current?.pending) return false
      if (Object.values(db).some(r=>r.scope===this.scope(j) && r.pending && r.slot===j.slot)) return false
      db[this.key(j)] = {version:randomUUID(),scope:this.scope(j),slot:j.slot,id,hash:j.hash,
        pending:true,at:nowCN(),history:current?.history||[]}
      return true
    })
  }
  record(j,row,version) {
    this.transaction(db=>{
      const prev = db[this.key(j)]
      assert(prev?.version===version && row.key===j.key && row.hash===j.hash && row.id)
      assert(!prev?.id || prev.id===row.id)
      assert(row.status==='published' || (row.status==='scheduled' && row.slot===j.slot))
      db[this.key(j)] = {scope:this.scope(j),version:randomUUID(),pending:false,id:row.id,
        slot:row.slot,hash:j.hash,history:[...(prev?.history||[]),{...row,at:nowCN()}]}
    })
  }
}

async function execute(job, browser, ledger, live) {
  const prior = ledger.get(job)
  if (prior && (prior.hash!==job.hash || (prior.pending && prior.slot!==job.slot) ||
      (prior.id && job.previousId && prior.id!==job.previousId))) return 'hold'
  const j = {...job, previousId:prior?.id || job.previousId}
  let version = prior?.version
  const snapshot = async () => {
    const v = await browser.snapshot(j, ledger.get(j))
    return {...v,pending:!!ledger.get(j)?.pending}
  }
  if (!live) return decide(j,await snapshot())
  let form
  const adapter = {
    snapshot,
    async prepare(_,action,id) {
      assert.equal(fingerprint(j),j.hash)
      form = await browser.prepare(j,action,id)
      return form
    },
    async reserve(_,rev,id) {
      const latest = await snapshot()
      if (latest.revision!==rev || decide(j,latest)!==(id?'edit':'create')) return false
      if (fingerprint(j)!==j.hash || !await browser.check(j,form)) return false
      if (!ledger.reserve(j,id,version)) return false
      version = ledger.get(j).version
      return true
    },
    async submit(_,action,id) { await browser.submit(j,action,id) },
    async record(_,row) { ledger.record(j,row,version) }
  }
  const result = await runOne(j,adapter)
  const unchanged=version===prior?.version && !prior?.pending
  const observedChange=!prior || prior.slot!==j.slot ||
    (result==='published' && prior.history.at(-1)?.status!=='published')
  if (unchanged && observedChange && ['confirmed','published'].includes(result)) {
    const v=await snapshot()
    if (decide(j,v)!==result) return 'verify'
    ledger.record(j,v.rows.find(r=>r.key===j.key),version)
  }
  return result
}
module.exports = {forms,plan,Ledger,execute,digest,nowCN,compact,fingerprint}
