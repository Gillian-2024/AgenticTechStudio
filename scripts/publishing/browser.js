'use strict'
const assert = require('node:assert/strict')
const {forms,compact,digest} = require('./season')
const {inspect,portals,visibleRows,normalize,wait,warning} = require('./list')

// Serialized into the creator tab. Restrict checks to the active form, including
// the shadow root used by Channels. Never click until all checks agree.
function inspectForm({platform:k,copy:c,collection,account,slot},edit) {
  const r=document.querySelector('wujie-app')?.shadowRoot||document
  const one=s=>r.querySelector(s)
  const all=s=>[...r.querySelectorAll(s)]
  const text=s=>one(s)?.innerText.trim()||''
  const value=s=>one(s)?.value||''
  const clean=s=>s.replace(/\[话题\]#|[\s\u200b\ufeff]/g,'')
  const eq=(a,b)=>clean(a)===clean(b)
  const topics=(c.topics||[]).map(t=>'#'+t).join('')
  const radio=(label)=>all('label').some(x=>x.innerText.trim()===label &&
    (x.dataset.checked==='true'||x.querySelector('input[type=radio]')?.checked))
  const body=document.body.innerText
  const checks={}
  let target,when,offset=0
  if(k==='xhs'){
    const on=name=>all('.custom-switch-card').find(x=>x.innerText.includes(name))?.querySelector('input')?.checked
    when=one('.post-time-switch-container')?.parentElement.querySelector('input.d-text')?.value
    checks.creator=body.includes(account)
    checks.title=value('input[placeholder^=填写标题]')===c.title
    checks.body=eq(text('.tiptap.ProseMirror'),c.body.join('')+topics)
    checks.collection=text('.collection-plugin-wrapper').split('\n').some(x=>x.trim()===collection)
    checks.cover=all('.cover img').some(x=>x.naturalHeight>=720)
    checks.ai=body.includes('笔记含AI合成内容')
    checks.original=!!on('原创声明')
    checks.scheduled=!!on('定时发布')
    target=one('xhs-publish-btn[submit-text="定时发布"][submit-disabled="false"]')
    const hasDraft=target?.getAttribute('is-save-draft')
    checks.layout=hasDraft===(edit?'false':'true') && target?.offsetWidth===680 && target?.offsetHeight===90
    offset=edit?0:72
  } else if(k==='dy'){
    when=value('input[placeholder=日期和时间]')
    checks.title=value('input[placeholder^=填写作品标题]')===c.title
    checks.body=eq(text('.zone-container'),c.body+topics)
    checks.collection=text('[class*=select-collection] .semi-select-selection').split('\n')[0].trim()===collection
    const sizes=all('img').filter(e=>e.naturalHeight).map(e=>e.offsetWidth+'x'+e.offsetHeight)
    checks.cover=sizes.includes('90x120')&&sizes.includes('160x120')
    checks.ai=all('[class*=selectText]').some(e=>e.innerText.trim()==='内容由AI生成'&&e.offsetWidth)
    checks.scheduled=radio('定时发布')
  } else if(k==='wx'){
    when=value('input[placeholder=请选择发表时间]')
    checks.creator=all('.name').some(x=>x.innerText.trim()===account)
    checks.title=value('input[placeholder^=填写短标题]')===c.title
    checks.body=eq(text('.input-editor'),c.desc+topics)
    checks.collection=text('.post-album-display')===collection
    checks.cover=!!one('.vertical-cover-wrap .edit-btn')
    checks.ai=text('.mark-tag-select .select-display')==='含AI生成内容'
    checks.scheduled=radio('定时')
  } else if(k==='bili'){
    when=all('.date-picker-date .date-show,.date-picker-timer .date-show').map(e=>e.innerText.trim()).join(' ')
    checks.scheduled=!!one('.time-container .switch-container-active')
    checks.title=value('input[placeholder=请输入稿件标题]')===c.title
    checks.body=eq(text('.ql-editor'),c.intro.join(''))
    checks.zone=text('.video-human-type .select-controller')===c.zone
    checks.tags=all('.tag-pre-wrp .label-item-v2-content').map(x=>x.innerText.trim()).sort().join()===
      [...c.tags,...(c.topic?[c.topic]:[])].sort().join()
    checks.cover=!!one('.cover-main .cover-img')
    const claim=one('input[placeholder="请选择符合您视频内容的创作声明"]')?.closest('.bcc-select')
    checks.ai=claim?.querySelector('li.selected')?.innerText.trim()==='含AI生成内容'
    checks.own=!!claim?.querySelector('.auth-content .option-text-selected')
    checks.subtitles=body.includes('已上传【中文】字幕')
    const checked=label=>all('.bcc-checkbox').some(x=>x.innerText.trim()===label&&
      (/checked/.test(x.className)||x.querySelector('input')?.checked))
    checks.rights=checked('开启')&&!checked('允许二创')
  }
  if(k!=='xhs'){
    const buttons=all(k==='bili'?'.submit-add':'button').filter(x=>x.offsetWidth&&!x.disabled&&
      x.innerText.trim()===({bili:'立即投稿',dy:'发布',wx:'发表'})[k])
    if(buttons.length===1)target=buttons[0]
  }
  checks.time=when===slot
  target?.scrollIntoView({block:'center'})
  const rect=target?.getBoundingClientRect()
  const pos=rect?[rect.left+rect.width/2+offset,rect.top+rect.height/2]:null
  checks.button=!!pos&&!!target.offsetWidth&&target.contains(r.elementFromPoint(pos[0],pos[1]))
  checks.clear=!/上传失败|上传中|验证|账号异常|频繁|登录过期|发布失败|风险提示/.test(
    [...document.querySelectorAll('[role=dialog],.d-modal,.toast,.error')].map(x=>x.innerText).join(' '))
  return {checks,pos,when}
}

async function editor(browser,page,j,selector,id,oldSlot){
  const [url,defaultRow]=portals[j.platform]
  const nodes=await page.evaluateHandle(sel=>{
    const root=document.querySelector('wujie-app')?.shadowRoot||document
    return [...root.querySelectorAll(sel)].filter(x=>x.offsetWidth)
  },selector||defaultRow)
  const data=await page.evaluate(visibleRows,selector||defaultRow,j.account,'.name')
  const index=data.rows.findIndex(r=>{
    const row=normalize(r,[j],j,null)
    return row.id===id && row.slot===oldSlot && row.key===j.key
  })
  assert(index>=0,'Cannot identify original')
  const card=(await nodes.getProperty(String(index))).asElement()
  await card.hover(); await wait(500)
  const button=await card.evaluateHandle((card,k)=>{
    if(k==='xhs'){
      const actions=card.querySelectorAll('.note-card__action-btn')
      if(actions.length===3&&!actions[1].className.includes('del')) return actions[1]
      return null
    }
    if(k==='wx')return [...card.querySelectorAll('.opr-item-wrap')].find(
      x=>x.textContent.trim()==='修改并重新发表')?.querySelector('.opr-item')
    return [...card.querySelectorAll('*')].reverse().find(x=>x.offsetWidth&&
      x.innerText?.trim()===(k==='dy'?'继续编辑':'编辑'))
  },j.platform)
  assert(button.asElement(),'Missing original edit control')
  if(j.platform==='xhs'){
    await button.asElement().hover()
    await wait(500)
    assert(await button.asElement().evaluate(el=>{
      const labels=[el.innerText,el.title,el.getAttribute('aria-label'),
        ...[...document.querySelectorAll('[role=tooltip],.d-tooltip')].filter(n=>n.offsetWidth).map(n=>n.innerText)]
      return labels.some(label=>/^编辑(笔记)?$/.test(label?.trim()))
    }),'Unverified edit button')
  }
  const prior=await browser.pages()
  await button.asElement().click()
  await wait(4500)
  const tabs=(await browser.pages()).filter(x=>!prior.includes(x)&&x.url().startsWith(new URL(url).origin+'/'))
  assert(tabs.length<=1)
  const form=tabs[0]||page
  const u=new URL(form.url())
  assert.equal(u.origin,new URL(url).origin)
  const key={dy:'iid',bili:'bvid',xhs:'id'}[j.platform]
  assert(key?u.searchParams.get(key):u.pathname==='/platform/post/create','Not an edit page')
  const old=await form.evaluate(inspectForm,{...j,slot:oldSlot},true)
  assert(old.checks.title&&old.checks.body&&old.checks.time&&old.checks.scheduled,'Unexpected original')
  return form
}

class Browser {
  constructor(browser,profile,jobs) {
    this.browser=browser
    this.profile=profile
    this.jobs=jobs
  }
  async snapshot(j,prior){
    this.old=null
    const page=await this.browser.newPage()
    try {
      await page.goto(portals[j.platform][0],{waitUntil:'domcontentloaded',timeout:45000})
      const view=await inspect(page,j.platform,this.profile,j,this.jobs,prior)
      this.old=view.rows.find(r=>r.key===j.key)
      if (this.page && this.old?.slot===j.slot && this.old.status==='scheduled' && this.old.hash===j.hash) this.done=true
      return view
    } finally { await page.close() }
  }
  async prepare(j,action,id){
    const api=forms[j.platform], edit=action==='edit'
    const page=await this.browser.newPage()
    this.page=page
    this.edit=edit
    if(edit){
      await page.goto(portals[j.platform][0],{waitUntil:'domcontentloaded'})
      const view=await inspect(page,j.platform,this.profile,j,this.jobs,null,true)
      assert(view.rows.some(r=>r.key===j.key&&r.id===id&&r.slot===this.old.slot))
      this.page=await editor(this.browser,page,j,this.profile.rowSelector,id,this.old.slot)
      if(this.page!==page)await page.close()
      await api.setSlot(this.page,j.slot)
    } else {
      await api.fill(page,j.copy,j.dir,j.fileKey,j.slot,j.collection)
    }
    this.formURL=this.page.url()
    const checked=await this.check(j)
    return {id,mode:'scheduled',slot:j.slot,hash:j.hash,account:j.account,
      key:j.key,platform:j.platform,checked}
  }
  async check(j) {
    const p=this.page
    assert(p.url()===this.formURL && new URL(p.url()).origin===new URL(portals[j.platform][0]).origin)
    await p.bringToFront()
    const data=await p.evaluate(inspectForm,j,this.edit)
    const failed=Object.keys(data.checks).filter(k=>!data.checks[k])
    if(failed.length)throw Error('Form check failed: '+failed.join(','))
    assert(!warning.test(await p.evaluate(()=>document.body.innerText)),'verification required')
    this.position=data.pos
    return true
  }
  async dispose(){
    if(this.page && !this.page.isClosed() && (this.done || this.page.url().startsWith(portals[this.jobs[0].platform][0])))await this.page.close()
    this.done=false
    this.page=null
  }
  async submit(j){
    const pos=this.position
    await this.check(j)
    assert.deepEqual(this.position,pos)
    await this.page.mouse.click(...pos)
    await wait(5500)
    if(!this.page.isClosed())assert(!warning.test(await this.page.evaluate(()=>document.body.innerText)),'verification required')
  }
}
module.exports={Browser,inspectForm,editor}
