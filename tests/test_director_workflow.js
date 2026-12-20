// Exercise the workflow host contract with local doubles. No models or video jobs.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const file = path.resolve(__dirname, '../.claude/workflows/season-animate.js')
const source = fs.readFileSync(file, 'utf8').replace('export const meta', 'const meta')
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
const workflow = new AsyncFunction('args', 'agent', 'parallel', source)

async function simulate(args, gate = 0, verdict = 'review=complete') {
  const calls = []
  const agent = async (prompt, { label }) => {
    calls.push({ label, prompt })
    if (label.startsWith('director-check:')) return 'direction=' + gate
    if (label.startsWith('gate:')) return 'gate=0'
    if (label.startsWith('av-reviewer:')) return verdict
    return 'ok'
  }
  const results = await workflow({ episodes: ['01'], ...args }, agent,
    jobs => Promise.all(jobs.map(job => job())))
  return { calls, result: results[0] }
}

async function tests() {
  const slug = 's03-demo'
  const next = await simulate({ slug })
  assert.deepEqual(next.calls.map(c => c.label), [
    'animation-director:01', 'performance-director:01', 'sound-designer:01',
    'director-check:01', 'animator:01#0', 'gate:01#0'
  ])
  assert.match(next.calls[3].prompt, /--require-bookends/)
  assert.match(next.calls[4].prompt, /bookends/)
  assert.equal(next.result.status, 'built')
  const blocked = await simulate({ slug }, 2)
  assert.equal(blocked.result.status, 'blocker')
  assert.equal(blocked.calls.length, 4)
  const old = await simulate({ slug: 's02-demo' })
  assert.equal(old.calls[0].label, 'animator:01#0')
  const review = await simulate({ slug, stage: 'review', episodes: ['guide'],
    media: { guide: 'test.mp4' } })
  assert.equal(review.calls[0].label, 'av-reviewer:guide')
  assert.match(review.calls[0].prompt, /guide\/timeline.json/)
  assert.match(review.calls[0].prompt, /--media "test.mp4"/)
  assert.match(review.calls[0].prompt, /--edge-dir/)
  assert.match(review.calls[0].prompt, /first.png.*last.png/)
  assert.equal(review.result.status, 'human-review')
  for (const [reply, status] of [['error', 'unverified'], ['review=incomplete', 'unverified'],
                                ['review=revise', 'needs-work'], ['no review=complete', 'unverified']]) {
    assert.equal((await simulate({ slug, stage: 'review' }, 0, reply)).result.status, status)
  }
}

tests().catch(error => { console.error(error); process.exitCode = 1 })
