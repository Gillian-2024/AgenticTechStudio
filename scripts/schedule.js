'use strict'
const assert = require('node:assert/strict')

// Beijing wall times only. Round trip to reject dates normalized by Date.parse.
function timestamp(slot) {
  assert.match(slot, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/)
  const value = Date.parse(slot.replace(' ', 'T') + ':00+08:00')
  assert(Number.isFinite(value) && new Date(value + 8 * 3600000).toISOString()
    .slice(0, 16).replace('T', ' ') === slot, 'invalid date')
  return value
}

function daily(first, times) {
  timestamp(first + ' 00:00')
  const start = Date.parse(first + 'T00:00Z')
  return times.map((time, i) => {
    const slot = new Date(start + Math.max(0, i - 1) * 86400000).toISOString().slice(0, 10) + ' ' + time
    timestamp(slot)
    return slot
  }).map((slot, i, slots) => {
    assert(!i || slot > slots[i - 1], 'guide must precede episode two')
    return slot
  })
}

// Always read the year as well as the month. Do not select a day after a missed click.
async function navigateMonth(slot, read, step) {
  timestamp(slot)
  const target = Number(slot.slice(0, 4)) * 12 + Number(slot.slice(5, 7))
  let expected
  for (let i = 0; i <= 12; i++) {
    const parts = (await read()).replace(/\s/g, '').match(/^(\d{4})年(0?[1-9]|1[0-2])月$/)
    assert(parts, 'unexpected calendar header')
    const current = Number(parts[1]) * 12 + Number(parts[2])
    assert(expected === undefined || expected === current, 'month did not advance by one')
    if (current === target) return
    const direction = Math.sign(target - current)
    assert(i < 12 && Math.abs(target - current) <= 12, 'outside calendar range')
    expected = current + direction
    await step(direction)
  }
}

// One trusted, complete snapshot of a single platform/account, including published posts.
// key identifies an approved work, not a slot. Never infer absence from a failed read.
function decide(job, view) {
  const {key, slot, account, platform, hash} = job
  timestamp(slot)
  assert(key && account && platform && hash, 'missing identity')
  if (view.complete !== true || view.blocked !== false || view.account !== account || view.platform !== platform) return 'hold'
  if (!Array.isArray(view.rows)) return 'hold'
  const ids = new Set()
  for (const row of view.rows) {
    if (!row?.id || !row.key || ids.has(row.id) ||
        !['scheduled', 'published', 'review'].includes(row.status)) return 'hold'
    ids.add(row.id)
    if (row.status === 'scheduled' || row.slot) {
      try { timestamp(row.slot) } catch { return 'hold' }
    }
    if (row.key !== key && (row.slot === slot || row.id === job.previousId)) return 'hold'
  }
  const hits = view.rows.filter(r => r.key === key)
  if (hits.length > 1) return 'hold'
  const old = hits[0]
  if (!old && job.previousId) return 'verify'
  if (old && job.previousId && old.id !== job.previousId) return 'hold'
  if (old && (old.hash !== hash || !old.id)) return 'hold'
  if (old?.status === 'published') return 'published'
  if (old?.status === 'scheduled' && old.slot === slot) return 'confirmed'
  if (view.pending !== false || (old && old.status !== 'scheduled')) return 'verify'
  if (old) timestamp(old.slot)
  const now = timestamp(view.now)
  if (timestamp(slot) <= now || (old && timestamp(old.slot) <= now)) return 'hold'
  const min = timestamp(view.earliest), max = timestamp(view.latest)
  if (min > max || timestamp(slot) < min) return 'hold'
  if (timestamp(slot) > max) return 'wait'
  return old ? 'edit' : 'create'
}

// The adapter owns credentials and durable storage. reserve must atomically compare
// the snapshot revision, lock the work + slot and persist intent before any click.
async function runOne(job, adapter) {
  const before = await adapter.snapshot(job)
  const action = decide(job, before)
  if (['confirmed', 'published'].includes(action) && before.pending === true) {
    await adapter.record(job, before.rows.find(r => r.key === job.key))
  }
  if (!['create', 'edit'].includes(action)) return action
  const id = before.rows.find(r => r.key === job.key)?.id
  const form = await adapter.prepare(job, action, id)
  if (form.id !== id || form.mode !== 'scheduled' || form.slot !== job.slot ||
      form.hash !== job.hash || form.account !== job.account || form.key !== job.key ||
      form.platform !== job.platform || form.checked !== true) return 'hold'
  if (!before.revision || !await adapter.reserve(job, before.revision, id)) return 'verify'
  // A timeout may happen after the platform accepted the request. Keep the lock.
  await adapter.submit(job, action, id)
  const after = await adapter.snapshot(job)
  const state = decide(job, after)
  const row = after.rows.find(r => r.key === job.key)
  if (state === 'hold') return 'hold'
  if (!['confirmed', 'published'].includes(state) || (id && row.id !== id)) return 'verify'
  await adapter.record(job, row)
  return state
}

module.exports = {timestamp, daily, navigateMonth, decide, runOne}

// Offline preview. One snapshot per account/platform. Re-read after each write.
if (require.main === module) {
  const {jobs, view} = JSON.parse(require('node:fs').readFileSync(0, 'utf8'))
  const keys = new Set(), slots = new Set()
  const actions = jobs.map(job => {
    assert(!keys.has(job.key) && !slots.has(job.slot), 'duplicate key or slot')
    keys.add(job.key)
    slots.add(job.slot)
    return {key: job.key, slot: job.slot, action: decide(job, view)}
  })
  console.log(JSON.stringify(actions, null, 2))
}
