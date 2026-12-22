const assert = require('node:assert/strict'), path = require('node:path')
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
const visible = page => page.evaluate(() => document.body.innerText)
async function fix(d,dir,key,ratio){
 const [w,h,label]=ratio==='34'?[90,120,'设置竖封面']:[160,120,'设置横封面']
 const get=()=>d.evaluate((w,h)=>{const e=[...document.querySelectorAll('[class*=coverControl] img')].find(e=>e.offsetWidth===w&&e.offsetHeight===h);if(!e)return;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}},w,h)
 if(!(await visible(d)).includes(label)){
 const r=await get();assert(r);await wait(500);await d.mouse.move(r.x+w/2,r.y+h/2);await wait(600)
 await d.evaluate(()=>[...document.querySelectorAll('div,span')].find(e=>e.innerText?.trim()==='编辑封面'&&e.offsetWidth&&e.childElementCount===0)?.click());await wait(2100)
 }
 const body=await visible(d);assert(body.includes(label)&&body.includes('上传封面')&&body.includes('完成'),'封面弹窗不匹配')
 const input=await d.evaluateHandle(()=>[...document.querySelectorAll('input[type=file]')].filter(i=>i.closest('[class*=selectArea]')?.offsetWidth)[0])
 await input.asElement().uploadFile(path.resolve(dir,key+'-cover-'+ratio+'.png'));await wait(5600)
 const xy=await d.evaluate(()=>{let e=[...document.querySelectorAll('button')].filter(e=>e.offsetWidth&&!e.disabled&&e.innerText.trim()==='完成').pop();if(!e)return;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})
 assert(xy);await wait(650);await d.mouse.click(...xy);await wait(4500)
}
module.exports = {fix}
