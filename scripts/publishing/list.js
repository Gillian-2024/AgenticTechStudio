'use strict'
const assert = require('node:assert/strict')
const {compact,digest,nowCN} = require('./season')
const {timestamp} = require('../schedule')

const portals = {
  xhs:['https://creator.xiaohongshu.com/new/note-manager','.note-card',/全部\s*[(（]?(\d+)/],
  bili:['https://member.bilibili.com/platform/upload-manager/article','.meta-wrp',/全部稿件\s*[(（]?(\d+)/],
  wx:['https://channels.weixin.qq.com/platform/post/list','.post-feed-item',/视频\s*[(（](\d+)/],
  dy:['https://creator.douyin.com/creator-micro/content/manage','[class*="creator-work-card__body"]',/作品\s*[(（](\d+)/]
}
const wait = ms=>new Promise(resolve=>setTimeout(resolve,ms))
const warning = /账号异常|安全验证|扫码验证|访问频繁|操作频繁|请求太频繁|请先登录|扫码登录|登录失效|验证码|风险提示|请完成验证|投稿次数已达/
const flat = s=>s.replace(/\s+/g,' ').trim()

function readTime(text) {
  const hits=[...text.matchAll(/(\d{4})[年-](\d{1,2})[月-](\d{1,2})日?\s+(\d\d:\d\d)(?![:\d])/g)]
  if (hits.length!==1) return null
  const [,y,m,d,t]=hits[0]
  const slot=y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0')+' '+t
  timestamp(slot)
  return slot
}

function normalize(raw,jobs,job,prior) {
  const text=flat(raw.text)
  assert(text && !warning.test(text),'unreadable row')
  const matches=jobs.filter(j=>compact(text).includes(j.needle))
  assert(matches.length<=1,'ambiguous work')
  const title=raw.title && compact(raw.title)
  const match=matches[0]
  const status=/未通过|发布失败|已拒绝|审核中|转码中|处理中/.test(text)?'review':
    /定时发布|将于/.test(text)?'scheduled':
    /已发布|修改描述和封面|发布于/.test(text)?'published':
    !match && (readTime(text)||/\d{4}年\d{2}月\d{2}日\s+\d{2}:\d{2}:\d{2}/.test(text))?'review':null
  assert(status && title,'incomplete list entry')
  if (!match && /…|\.\.\./.test(title)) {
    const prefix=title.split(/…|\.\.\./)[0]
    assert(!jobs.some(j=>j.needle.startsWith(prefix)),'truncated work title')
  }
  const slot=readTime(text)
  assert(status!=='scheduled'||slot,'incomplete scheduled time')
  // A stable public link is preferred. A normalized title is only a lookup key,
  // never independent proof of the uploaded bytes.
  const id=raw.id || 'title-'+digest(match?.needle||title)
  assert(!matches.length || title.includes(match.needle) ||
    compact(text).replace(/^\d+:\d+/, '').startsWith(match.needle),'uncertain title')
  const row={id,key:match?.key||'other-'+digest(title),slot,status}
  if (match?.key===job.key) {
    if (prior && (!prior.id || prior.id===id)) row.hash=prior.hash
    else if (job.previousId===id && job.originalHash===job.hash) row.hash=job.hash
  }
  return row
}

// Self-contained for execution in the creator tab. No cookies or internal APIs.
function visibleRows(selector, account, nameSelector) {
  const root=document.querySelector('wujie-app')?.shadowRoot||document
  const text = root===document ? document.body.innerText :
    [...root.children].map(x=>x.innerText||'').join('\n')
  const accountOK=[...new Set([root,document])].some(r=>[...r.querySelectorAll(nameSelector)]
    .some(x=>x.offsetWidth && x.innerText?.trim()===account))
  const cards=[...root.querySelectorAll(selector)].filter(x=>x.offsetWidth)
  const rows=cards.map(card=>{
    const a=card.querySelector('a[href*="/video/"],a[href*="/explore/"]')
    const title=card.querySelector('.desc,.note-card__title,[class*="creator-work-card__title"],.title')?.innerText
    return {text:card.innerText,title:(title||card.innerText).split('\n').find(t=>t.trim()&&!/^\d+:\d+$/.test(t.trim())),
      id:card.dataset.id||card.dataset.aid||card.dataset.noteId||a?.pathname}
  })
  return {rows,text,accountOK}
}

// Some dashboards show the account only on the signed-in home page.
async function verifyHome(page,k,account) {
  const home={
    wx:['https://channels.weixin.qq.com/platform','.finder-info .finder-nickname'],
    dy:['https://creator.douyin.com/creator-micro/home','[class*="home-micro-"] [class^="header-"] > [class^="left-"] > [class^="name-"]'],
    bili:['https://account.bilibili.com/account/home','.home-top-msg-name']
  }[k]
  if(!home)return false
  const tab=await page.browserContext().newPage()
  try {
    await tab.goto(home[0],{waitUntil:'domcontentloaded'})
    for(let i=0;i<12;i++){
      await wait(650)
      assert(new URL(tab.url()).origin===new URL(home[0]).origin,'unexpected account site')
      const {names,text}=await tab.evaluate(sel=>({
        names:[...document.querySelectorAll(sel)].filter(x=>x.offsetWidth).map(x=>x.innerText.trim()),
        text:document.body.innerText
      }),home[1])
      assert(!warning.test(text),'account verification')
      if(names.length){
        assert(names.length===1 && names[0]===account,'account mismatch')
        return true
      }
    }
    throw Error('account unavailable')
  } finally {await tab.close();await page.bringToFront()}
}

// Douyin appends cards to one continuous list. Two historical uploads may
// have the same title and minute. Keep both, never deduplicate target works.
function indexHistory(rows,now) {
  const counts=new Map()
  for(const row of rows){
    if(!row.id.startsWith('title-') || row.key!=='other-'+row.id.slice(6) ||
       !row.slot || row.slot>=now || row.status==='scheduled')continue
    const index=counts.get(row.id)||0
    counts.set(row.id,index+1)
    if(index)row.id+=':history:'+index
  }
}

async function inspect(page,k,profile,job,jobs,prior,locate=false) {
  const [url,selector,totalPattern]=portals[k]
  const nameSelector=profile.nameSelector||(k==='xhs'?'.user-info .name-box':':not(*)')
  const scan=()=>page.evaluate(visibleRows,profile.rowSelector||selector,job.account,nameSelector)
  const seen=new Map()
  await page.bringToFront()
  let total, identity=false, stalled=0
  for(let pass=0;pass<100;pass++){
    await wait(900)
    assert(new URL(page.url()).origin===new URL(url).origin,'unexpected site')
    if(k==='wx' && new URL(page.url()).pathname==='/login.html'){
      assert(pass<10,'login required')
      continue
    }
    const data=await scan()
    assert(!warning.test(data.text),'account verification')
    if(!identity && !data.accountOK && data.rows.length && !profile.nameSelector)
      identity=await verifyHome(page,k,job.account)
    identity ||= data.accountOK
    const count=data.text.match(totalPattern)?.[1]
    if(count===undefined || !identity) {
      assert(pass<15,'account or total unverified')
      continue
    }
    total ??= Number(count)
    assert(total===Number(count),'list changed during scan')
    const before=seen.size
    const rows=data.rows.map(r=>normalize(r,jobs,job,prior))
    if(k==='dy'){
      // Require the final snapshot itself to contain the entire list.
      seen.clear()
      indexHistory(rows,nowCN())
    }
    if(locate && rows.some(r=>r.key===job.key))return {rows}
    assert(new Set(rows.map(r=>r.id)).size===rows.length,'ambiguous duplicate rows')
    for(const row of rows) {
      if(seen.has(row.id))assert.deepEqual(row,seen.get(row.id))
      seen.set(row.id,row)
    }
    if(seen.size===total) {
      if (!total) {
        assert(profile.emptySelector && await page.$(profile.emptySelector),'zero count not independently verified')
      }
      const result=[...seen.values()].sort((a,b)=>a.id.localeCompare(b.id))
      const now=nowCN()
      for(const row of result) {
        if(row.status==='published' && row.slot && row.slot>now)row.status='review'
      }
      const offset=min=>new Date(timestamp(now)+(480+min)*60000).toISOString().slice(0,16).replace('T',' ')
      return {complete:true,blocked:false,platform:k,account:job.account,rows:result,now,
        earliest:offset(job.leadMinutes),latest:offset(job.windowMinutes),revision:digest(JSON.stringify(result))}
    }
    assert(seen.size<total,'list larger than counter')
    if(!rows.length) { assert(pass<12,"empty list");continue }
    stalled=seen.size===before?stalled+1:0
    assert(stalled<4,'pagination stalled')
    if(stalled && k==='bili'){await wait(1000);continue}
    const moved=await page.evaluate(selector=>{
      const root=document.querySelector('wujie-app')?.shadowRoot||document
      const next=[...root.querySelectorAll('button,a,li,span')].reverse().find(x=>x.offsetWidth&&x.innerText.trim()==='下一页'&&!x.disabled&&!/disabled/.test(x.className))
      if(next){next.click();return true}
      const last=[...root.querySelectorAll(selector)].at(-1)
      last?.scrollIntoView({block:'end'})
      const container=last?.closest('.content')
      if(container)container.scrollTop=container.scrollHeight
      const rect=last?.getBoundingClientRect()
      return rect && [rect.left+rect.width/2,Math.max(1,Math.min(innerHeight-10,rect.bottom-20))]
    },profile.rowSelector||selector)
    assert(moved,'missing page')
    if(k==='dy' && Array.isArray(moved)){
      await page.mouse.move(...moved)
      await page.mouse.wheel({deltaY:1900})
    }
    await wait(1200)
  }
  throw Error('partial list, stopped')
}
module.exports={indexHistory,portals,wait,warning,readTime,normalize,visibleRows,inspect}
