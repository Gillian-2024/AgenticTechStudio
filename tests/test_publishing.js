const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {Ledger,execute,plan,fingerprint}=require('../scripts/publishing/season')
const {decide}=require('../scripts/schedule')
const {normalize}=require('../scripts/publishing/list')
const {tick}=require('../scripts/publish_season')

const job={key:'demo-03',account:'studio',platform:'xhs',slot:'2031-01-01 12:00',files:[],copy:{title:'demo'}}
job.hash=fingerprint(job)
const view={platform:'xhs',account:job.account,complete:true,pending:false,blocked:false,revision:'v1',
  now:'2030-12-20 12:00',earliest:'2030-12-20 15:00',latest:'2031-01-02 12:00',rows:[]}
const row={key:job.key,id:'one',hash:job.hash,status:'scheduled',slot:job.slot}
function setup(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ats-unit-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const ledger=new Ledger(dir)
  const state={rows:[],writes:[],snapshot:async()=>({...view,rows:state.rows}),
    prepare:async(j,action,id)=>({...j,id,checked:true,mode:'scheduled'}),
    check:async()=>true,
    submit:async(j,action,id)=>{ state.writes.push([action,id]);state.rows=[{...row,slot:j.slot}] }}
  return {dir,ledger,state}
}
test('conflict before success, unknown rows, missing or invalid times stop writes',()=>{
  for(const rows of [[row,{...row,id:'two',key:'other'}],[{}],[{id:'x',status:'review'}],
    [{...row,slot:null}],[{...row,slot:'2030-12-32 00:00'}]])assert.equal(decide(job,{...view,rows}),'hold')
})
test('create, restart, edit original, then replay without a duplicate',async t=>{
  const {dir,ledger,state}=setup(t)
  assert.equal(await execute(job,state,ledger,true),'confirmed')
  const next={...job,slot:'2030-12-30 12:00'}
  for(let i=0;i<2;i++)assert.equal(await execute(next,state,new Ledger(dir),true),'confirmed')
  assert.deepEqual(state.writes,[['create',undefined],['edit','one']])
  assert.equal(ledger.get(job).history.length,2)
  state.rows=[]
  assert.equal(await execute(next,state,ledger,true),'verify')
})
test('crash after click, restart and reconcile without a second submit',async t=>{
  const {dir,ledger,state}=setup(t)
  const submit=state.submit
  state.submit=async(...args)=>{await submit(...args);throw Error('lost reply')}
  await assert.rejects(execute(job,state,ledger,true))
  assert.equal(ledger.get(job).pending,true)
  assert.equal(await execute(job,state,new Ledger(dir),true),'confirmed')
  assert.equal(ledger.get(job).pending,false)
  assert.equal(ledger.get(job).history.length,1)
  assert.equal(state.writes.length,1)
})
test('reserve detects another writer and protects both work and slot',t=>{
  const {ledger}=setup(t)
  assert(ledger.reserve(job))
  assert(!ledger.reserve({...job,key:'other'}))
  assert(!ledger.reserve({...job,slot:'2031-01-02 12:00'}))
})
test('list changes between prepare and reserve',async t=>{
  const {ledger,state}=setup(t)
  let i=0
  state.snapshot=async()=>({...view,revision:String(++i)})
  assert.equal(await execute(job,state,ledger,true),'verify')
  assert.equal(state.writes.length,0)
})
test('manual work requires an explicit binding, no hash manufactured from the schedule',()=>{
  const j={...job,needle:'demo'}
  const raw={id:'one',title:'demo',text:'demo 定时发布 2031年1月1日 12:00'}
  assert.equal(decide(j,{...view,rows:[normalize(raw,[j],j)]}),'hold')
  const bound={...j,previousId:'one',originalHash:job.hash}
  assert.equal(decide(bound,{...view,rows:[normalize(raw,[bound],bound)]}),'confirmed')
  assert.throws(()=>normalize({...raw,text:'demo 定时发布'},[j],j))
})
test('live pause is scoped to a platform, no write on preview',async t=>{
  const {ledger,state}=setup(t)
  const input={config:{platforms:{wx:{},xhs:{}}},jobs:[{...job,platform:'wx'},job]}
  const factory=()=>({...state,dispose:async()=>{}})
  assert.deepEqual((await tick(input,ledger,false,factory)).map(x=>x.status),['hold','create'])
  assert.equal(state.writes.length,0)
})
test('new season loaded from data only, all four material hashes include copy',t=>{
  const {dir}=setup(t)
  const profile={account:'demo',collection:'sample',guide:'10:00',time:'20:00',final:'12:00',leadMinutes:10,windowMinutes:120}
  const config={season:'demo',first:'2030-12-31',platforms:Object.fromEntries(['wx','bili','dy','xhs'].map(k=>[k,profile])),
    episodes:['01','02','03'].map(key=>({key,section:'第'+key+'集'}))}
  for(const {key,section} of config.episodes){
    const folder=path.join(dir,key);fs.mkdirSync(folder)
    for(const ext of ['.mp4','.srt','-cover-34.png','-cover-43.png','-cover-169.png'])fs.writeFileSync(path.join(folder,key+ext),key)
    fs.writeFileSync(path.join(folder,'publish.md'),`# sample
## ${section}
**小红书**
标题：示例${key}
正文：
例子
#测试
**抖音**
标题：示例${key}
简介：说明
话题：#测试
**视频号**
标题：示例${key}
描述：说明${key} #测试
**B站**
标题：示例${key}
分区：知识
简介：例子
标签：测试
话题：
`)
  }
  const jobs=plan(config,dir)
  assert.equal(jobs.length,12)
  assert.equal(jobs.filter(j=>j.slot==='2031-01-01 12:00').length,4)
  fs.appendFileSync(path.join(dir,'01','01.mp4'),'modified')
  assert.notEqual(fingerprint(jobs[0]),jobs[0].hash)
  assert.throws(()=>plan({...config,platforms:{dy:{...profile,collection:''}}},dir))
})

test('review dominates schedule and a bare date cannot prove publication',()=>{
  const j={...job,needle:'demo'}
  const raw={id:'one',title:'demo',text:'demo 审核中 定时发布 2031年1月1日 12:00'}
  const item=normalize(raw,[j],j,{hash:j.hash})
  assert.equal(decide(j,{...view,rows:[item]}),'verify')
  assert.throws(()=>normalize({...raw,text:'demo 2031-01-01 12:00'},[j],j))
})
test('watch sleeps to the opening and ignores paused accounts',()=>{
  const {nextWake}=require('../scripts/publish_season')
  const j={...job,windowMinutes:120}
  const result={...j,status:'wait'}
  assert.equal(nextWake([j],[result],view.now),Date.parse('2031-01-01T10:00:00+08:00'))
  for(const status of ['hold','verify','deferred'])assert.equal(nextWake([j],[result,{...result,status}],view.now),Infinity)
  assert.equal(nextWake([j],[{...result,status:'confirmed'}],view.now),Infinity)
})
test('account pause survives a restart but audit stays available',async t=>{
  const {ledger,state}=setup(t)
  const input={config:{platforms:{xhs:{}}},jobs:[job]}
  const run=async live=>(await tick(input,ledger,live,()=>state))[0].status
  state.rows=[{}]
  assert.equal(await run(true),'hold')
  state.rows=[]
  assert.equal(await run(true),'deferred')
  assert.equal(await run(false),'create')
  assert.equal(state.writes.length,0)
})
test('a manually corrected slot updates the ledger without a write',async t=>{
  const {ledger,state}=setup(t)
  await execute(job,state,ledger,true)
  const updated={...job,slot:'2031-01-02 12:00'}
  state.rows=[{...row,slot:updated.slot}]
  assert.equal(await execute(updated,state,ledger,true),'confirmed')
  assert.equal(ledger.get(job).slot,updated.slot)
  assert.equal(state.writes.length,1)
})
test('four accounts can run a full cycle and replay without reposting',async t=>{
  const {ledger}=setup(t)
  const platforms={wx:{},dy:{},bili:{},xhs:{}}
  const jobs=Object.keys(platforms).map(platform=>({...job,platform}))
  const input={config:{platforms},jobs}
  const records=new Map()
  let writes=0
  const factory=(_, [j])=>({
    snapshot:async()=>({...view,platform:j.platform,rows:records.get(j.platform)||[]}),
    prepare:async()=>({...j,checked:true,mode:'scheduled'}),
    check:async()=>true,
    submit:async()=>{writes++;records.set(j.platform,[row])}
  })
  for(let n=0;n<2;n++){
    const results=await tick(input,ledger,true,factory)
    assert.deepEqual(results.map(r=>r.status),Array(4).fill('confirmed'))
    assert.equal(writes,4)
  }
})
