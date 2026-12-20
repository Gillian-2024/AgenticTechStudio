// Run with the same local Chrome and puppeteer-core as scripts/frame_audit.js.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { spawnSync } = require('node:child_process')

const script = path.resolve(__dirname, '../scripts/frame_audit.js')
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'frame-audit-test-'))
const page = path.join(root, 'index.html')
const report = path.join(root, 'audit.json')
const caption = '<div style="position:absolute;left:180px;top:300px;color:black">Hello</div>'

function run(body, { selector = '#stage', seek = '', error, step = '0.1' } = {}) {
  fs.writeFileSync(page, `<!DOCTYPE html><body>${body}<script>window.seek=t=>{${seek}}</script>`)
  fs.writeFileSync(report, '["old"]') // Preserve reports from earlier runs.
  const result = spawnSync(process.execPath, [script, page, '0.1', root, step], {
    encoding: 'utf8', timeout: 30000, env: { ...process.env, AUDIT_ROOT: selector }
  })
  if (result.error) throw result.error
  if (error) {
    assert.notEqual(result.status, 0, 'expected failure')
    assert.match(result.stderr, error)
    assert.doesNotMatch(result.stdout, /0 issue ranges/)
    assert.equal(fs.readFileSync(report, 'utf8'), '["old"]')
  } else {
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /2 frames checked/)
    return JSON.parse(fs.readFileSync(report, 'utf8'))
  }
}

try {
  run(caption, { error: /Missing audit root #stage/ })
  run('', { selector: 'body', error: /No visible content/ })
  run('<div id="stage"><svg width="800" height="600"></svg></div>', { error: /No visible content/ })
  run('<div id="stage"><canvas width="1080" height="1920"></canvas></div>', { error: /Blank first frame/ })
  run(`<div id="stage">${caption}</div>`, {
    seek: 'if(t>0) document.body.style.visibility="hidden"', error: /No visible content.*0\.1s/
  })
  run(caption, { step: '0', error: /positive step/ })
  assert.deepEqual(run(`<div id="stage">${caption}</div>`), [])
  const violations = run('<div>outside safe area</div>', { selector: 'body' })
  assert.ok(violations.some(item => item.issue.startsWith('TEXT_SAFE')))
  console.log('8 frame audit checks passed')
} finally {
  fs.rmSync(root, { recursive: true, force: true })
}
