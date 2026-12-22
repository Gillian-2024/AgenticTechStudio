const {test} = require('node:test')
const assert = require('node:assert/strict')
const {timestamp, daily, navigateMonth, decide, runOne} = require('../scripts/schedule')
const job = {key:'demo-03', account:'demo', platform:'example', slot:'2031-01-01 12:00', hash:'sample'}
const base = {account:'demo', platform:'example', revision:'v1', now:'2030-12-31 10:00',
  earliest:'2030-12-31 11:00', latest:job.slot, blocked:false, pending:false, complete:true, rows:[]}
const row = {...job, id:'draft', status:'scheduled'}
const old = {...row, slot:'2031-01-02 12:00'}

test('double premiere then daily through year end', () => {
  const slots = daily('2030-12-24', ['10:00', ...Array(16).fill('20:00'), '12:00'])
  assert.equal(slots[2], '2030-12-25 20:00')
  assert.equal(slots[17], '2031-01-09 12:00')
  assert.throws(() => daily('2030-01-01', ['20:00','10:00']))
  assert.throws(() => timestamp('2031-02-29 12:00'))
})

test('navigate Dec to Jan and back; reject year picker, ignored and double clicks', async () => {
  for (const [slot, labels, dir] of [
    [job.slot, ['2030年\n12月','2031年01月'], 1],
    [base.now, ['2031年1月','2030年12月'], -1]
  ]) await navigateMonth(slot, () => labels.shift(), d => assert.equal(d,dir))
  for (const second of ['2030年12月','2031年2月','2025-2036']) {
    const labels = ['2030年12月',second]
    await assert.rejects(navigateMonth(job.slot, () => labels.shift(), () => {}))
  }
})

for (const [label, change, want] of [
  ['window boundary', {}, 'create'],
  ['future window', {latest:'2030-12-31 18:00'}, 'wait'],
  ['past slot', {now:job.slot}, 'hold'],
  ['partial list', {complete:false}, 'hold'],
  ['verification', {blocked:true}, 'hold'],
  ['wrong creator', {account:'other'}, 'hold'],
  ['wrong platform', {platform:'other'}, 'hold'],
  ['occupied slot', {rows:[{...row,key:'other'}]}, 'hold'],
  ['duplicate works', {rows:[row,old]}, 'hold'],
  ['wrong asset', {rows:[{...row,hash:'other'}]}, 'hold'],
  ['manual submit', {rows:[row]}, 'confirmed'],
  ['old slot', {rows:[old]}, 'edit'],
  ['in review', {rows:[{...row,status:'review'}]}, 'verify'],
  ['already public', {rows:[{...row,status:'published'}]}, 'published']
]) test(label, () => assert.equal(decide(job, {...base,...change}),want))

test('missing original cannot become a new post', () => {
  assert.equal(decide({...job,previousId:'draft'},base),'verify')
})

function fake() {
  const calls = []
  let view = {...base,rows:[old]}
  return {calls, snapshot:async()=>view,
    prepare:async()=>({...job,id:'draft',checked:true,mode:'scheduled'}),
    reserve:async()=>{calls.push('lock'); view={...view,pending:true}; return true},
    submit:async(j,action,id)=>{calls.push([action,id]);view={...view,rows:[row]}},
    record:async()=>{calls.push('receipt');view={...view,pending:false}}}
}
test('edit in place and confirm only once',async()=>{
  const a=fake()
  assert.equal(await runOne(job,a),'confirmed')
  assert.equal(await runOne(job,a),'confirmed')
  assert.deepEqual(a.calls,['lock',['edit','draft'],'receipt'])
})
test('ambiguous timeout retains intent and never resubmits',async()=>{
  const a=fake()
  a.submit=async()=>{throw Error('timeout')}
  await assert.rejects(runOne(job,a),/timeout/)
  assert.equal(await runOne(job,a),'verify')
  assert.deepEqual(a.calls,['lock'])
})
test('wrong time, missing declaration or immediate mode prevents submission',async()=>{
  for (const patch of [{slot:old.slot},{checked:false},{mode:'now'}]) {
    const a=fake(), prepare=a.prepare
    a.prepare=async()=>({...await prepare(),...patch})
    assert.equal(await runOne(job,a),'hold')
    assert.deepEqual(a.calls,[])
  }
})
for (const [name, result] of [['review after submit',{...row,status:'review'}],['stale receipt',old]]) {
  test(name,async()=>{
    const a=fake(), snapshot=a.snapshot
    a.snapshot=async()=>a.calls.length ? {...base,rows:[result]} : snapshot()
    assert.equal(await runOne(job,a),'verify')
    assert.deepEqual(a.calls,['lock',['edit','draft']])
  })
}
