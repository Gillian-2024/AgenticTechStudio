'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {loadReceipts,reconcile}=require('../scripts/publishing/receipts')
const {normalize,portals}=require('../scripts/publishing/list')
const job={id:'demo',ep:'01',hash:'a'.repeat(64),title:'示例',body:'内容',k:'xhs',platform:'demo',slot:'2030-12-31 12:00'}
test('legacy evidence must bind to the correct source, copy, time and hash',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'audit-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  fs.mkdirSync(path.join(dir,'receipts'))
  fs.writeFileSync(path.join(dir,'jobs.json'),JSON.stringify({demo:job}))
  const read=patch=>{
    fs.writeFileSync(path.join(dir,'receipts/demo.json'),JSON.stringify({...job,
      source:portals.xhs[0],evidence:'审核中 示例 定时发布 '+job.slot,status:'平台已确认',...patch}))
    return loadReceipts(dir)
  }
  assert.equal(read({}).xhs.length,1)
  for(const patch of [{hash:'b'.repeat(64)},{title:'其他'},{source:'invalid'},{evidence:'示例 定时发布 2030-12-31 12:01'}])
    assert.throws(()=>read(patch))
})
test('scheduled time excludes B site upload timestamp and accepts only unique matches',()=>{
  const j={...job,key:job.id,needle:job.title}
  const r=normalize({title:'示例',text:'示例 2030年12月29日 12:00:20 定时发布 2030年12月31日 12:00'},[j],j)
  const check=rows=>reconcile([j],{complete:true,blocked:false,rows})[0].status
  assert.equal(check([r]),'matched')
  assert.equal(check([r,r]),'unresolved')
  assert.equal(check([]),'unresolved')
  assert.equal(check([{...r,status:'review'}]),'review')
  assert.equal(check([{...r,slot:'2031-01-01 12:00'}]),'changed')
  assert.equal(check([r,{...r,key:'other'}]),'conflict')
  assert.throws(()=>reconcile([j],{complete:false,rows:[r]}))
})
test('same-minute history cannot hide duplicate scheduled or target works',()=>{
  const {indexHistory}=require('../scripts/publishing/list')
  const first={id:'title-abc',key:'other-abc',slot:'2030-01-01 10:00',status:'published'}
  for(const patch of [{},{key:'episode'},{status:'scheduled'},{slot:'2032-01-01 10:00'}]){
    const rows=[{...first,...patch},{...first,...patch}]
    indexHistory(rows,'2031-01-01 10:00')
    assert.equal(rows[0].id===rows[1].id,!!Object.keys(patch).length)
  }
})
