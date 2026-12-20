const puppeteer=require('puppeteer-core'),assert=require('assert').strict, path=require('path');
(async()=>{
 const b=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-background-networking']});
 try {
 const p=await b.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.toString()));
 await p.setViewport({width:1280,height:1072});
 await p.setOfflineMode(true);
 await p.goto('file://'+path.resolve(__dirname,'../assets/characters/bit/demo.html'));
 async function at(t){
  await p.evaluate(u=>window.seek(u),t);
  return p.screenshot();
 }
 let a=await at(.27);
 await at(.6);await at(.95);
 let v=await at(.27);
 assert.ok(!a.equals(await at(.6)), 'pose timeline must move');
 assert.strictEqual(await p.evaluate(()=>document.querySelectorAll('.actor > svg').length),16);
 assert.deepEqual(Buffer.compare(a,v),0);
 assert.deepEqual(errors,[]);
 console.log('16 poses deterministic render OK');
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
