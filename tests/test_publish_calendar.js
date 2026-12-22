// No connections to creator sites or to a running Chrome. All pages are inline fixtures.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {forms}=require('../scripts/publishing/season')
const {inspectForm}=require('../scripts/publishing/browser')
const chrome=process.env.ATS_TEST_CHROME
const style='<style>span,svg,button,a,li,.d-datepicker-cell,.date-item{display:inline-block;min-width:25px;height:25px}svg{width:25px}body{margin:30px}</style>'
const marker='<input id="slot" value="2030-12-31 12:00">'
const next="document.getElementById('month').textContent='2031年1月'"
const pick="document.getElementById('slot').value='2031-01-01 12:00'"
const fixtures={
  xhs:`<div><span class="post-time-switch-container"></span><input class="d-text" id="slot" value="2030-12-31 12:00"></div>
    <div class="post-time-date-picker-popover-class"><div class="d-datepicker-header">
    <span class="d-clickable"><svg></svg></span><span class="d-clickable"><svg></svg></span>
    <h6 class="d-clickable d-datepicker-selector" id="month">2030年12月</h6>
    <span class="d-clickable" onclick="${next}"><svg></svg></span><span class="d-clickable"><svg></svg></span></div>
    <div class="d-datepicker-cell placeholder">1</div><div class="d-datepicker-cell" onclick="${pick}">1</div>
    <div class="d-timepicker-timebar"><span class="d-timepicker-time">12</span></div>
    <div class="d-timepicker-timebar"><span class="d-timepicker-time">00</span></div></div>`,
  dy:`<input placeholder="日期和时间" id="slot" value="2030-12-31 12:00">
    <div class="semi-datepicker-switch"></div>
    <div class="semi-datepicker-navigation"><button></button><span id="month">2030年12月</span><button onclick="${next}"></button></div>
    <div class="semi-datepicker-day offset">1</div><div class="semi-datepicker-day" onclick="${pick}">1</div>`,
  bili:`${marker}<div class="time-container"><span class="switch-container-active"></span></div>
    <button class="date-picker-date">date</button><div class="date-picker-nav-wrp">
    <span class="date-picker-nav-title" id="month">2030年12月</span><button class="next-btn-day"></button>
    <button class="next-btn-month" onclick="${next}"></button></div>
    <div class="date-picker-container"><div class="date-item disabled">1</div><div class="date-item" onclick="${pick}">1</div></div>
    <button class="date-picker-timer">time</button><div class="time-picker-panel-select-wrp"><span>12</span></div>
    <div class="time-picker-panel-select-wrp"><span>00</span></div>`
}
test('platform calendars in a disposable browser',{skip:!chrome},async t=>{
  const b=await require('puppeteer-core').launch({executablePath:chrome,headless:true,
    args:['--disable-background-networking','--disable-sync','--no-first-run']})
  try{
    for(const [name,html] of Object.entries(fixtures))await t.test(name,async()=>{
      const p=await b.newPage()
      await p.setOfflineMode(true)
      await p.setContent(style+html)
      await forms[name].setSlot(p,'2031-01-01 12:00')
      assert.equal(await p.$eval('#slot',x=>x.value),'2031-01-01 12:00')
      await p.close()
    })
    await t.test('wx shadow root / reverse selection / reset AI declaration',async()=>{
      const p=await b.newPage()
      await p.setOfflineMode(true)
      await p.setContent('<wujie-app></wujie-app>')
      await p.evaluate(css=>{
        const r=document.querySelector('wujie-app').attachShadow({mode:'open'})
        r.innerHTML=css+`<div class="name">demo</div><div class="vertical-cover-wrap"><button class="edit-btn"></button></div>
          <input placeholder="填写短标题" value="动画"><div class="input-editor">说明 #演示</div>
          <div class="post-album-display">季节</div><button class="mark-tag-select"><span class="select-display">请选择</span></button>
          <div class="mark-tag-option"><span class="option-main">含AI生成内容</span></div>
          <label><input type="radio" checked>定时</label>
          <dl><input placeholder="请选择发表时间" value="2031-01-01 20:00"><div class="weui-desktop-picker__dd">
          <span class="weui-desktop-picker__panel__label">2031年</span><span class="weui-desktop-picker__panel__label">1月</span>
          <button class="weui-desktop-btn__icon__left"></button>
          <div class="weui-desktop-picker__table"><a class="faded">31</a><a id="day">31</a></div>
          <div class="weui-desktop-picker__time"><input></div>
          <ul class="weui-desktop-picker__time__hour"><li>20</li></ul><ul class="weui-desktop-picker__time__minute"><li>00</li></ul>
          </div></dl><button>发表</button>`
        r.querySelector('.option-main').onclick=()=>{r.querySelector('.select-display').innerText='含AI生成内容'}
        r.querySelector('.weui-desktop-btn__icon__left').onclick=()=>{
          const labels=r.querySelectorAll('.weui-desktop-picker__panel__label')
          labels[0].innerText='2030年';labels[1].innerText='12月'
        }
        r.querySelector('#day').onclick=()=>{r.querySelector('dl input').value='2030-12-31 20:00'}
      },style)
      const j={platform:'wx',account:'demo',slot:'2030-12-31 20:00',collection:'季节',copy:{title:'动画',desc:'说明',topics:['演示']}}
      assert.equal((await p.evaluate(inspectForm,j,true)).checks.ai,false)
      await forms.wx.setSlot(p,j.slot)
      const {checks}=await p.evaluate(inspectForm,j,true)
      assert.deepEqual(Object.keys(checks).filter(k=>!checks[k]),[])
    })
  } finally {await b.close()}
})
