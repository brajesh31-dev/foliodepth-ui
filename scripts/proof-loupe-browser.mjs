import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
const port=Number(process.env.FOLIODEPTH_LOUPE_PORT??4381);
const base=process.env.FOLIODEPTH_URL??`http://127.0.0.1:${port}/`;
const server=process.env.FOLIODEPTH_URL?null:spawn(process.execPath,['scripts/serve.mjs'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const errors=[];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function open(context) {
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(String(r.status())+' '+r.url());});
  await page.goto(base+'components/proof-loupe/demo.html');
  const control=page.locator('fd-proof-loupe'), surface=control.locator('.stage');
  await control.locator('.pin:enabled').waitFor();
  await surface.scrollIntoViewIfNeeded();
  return {page,control,surface};
}
const closeTo=(got,expected)=>assert(Math.abs(got-expected)<.015,`expected ${expected}, got ${got}`);
try {
 for(let i=0;i<40;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===39)throw e;}await sleep(75);}
 browser=await chromium.launch({headless:true,executablePath:process.env.FOLIODEPTH_CHROMIUM||undefined,args:['--no-sandbox']});
 const wide=await browser.newContext({viewport:{width:1280,height:900}});
 const {page,control,surface}=await open(wide);
 const b=await surface.boundingBox();assert(b);
 const mouseAt=(x,y)=>page.mouse.move(b.x+b.width*x,b.y+b.height*y,{steps:3});
 await control.evaluate(e=>{e.dataset.events='0';e.addEventListener('proofloupechange',()=>e.dataset.events=String(Number(e.dataset.events)+1));});
 await mouseAt(.3,.4);
 assert(await control.locator('.lens').isVisible());
 assert.equal(await control.getAttribute('data-events'),'0');
 await page.mouse.down();await mouseAt(.66,.46);
 assert.equal(await control.getAttribute('data-events'),'0');
 await page.mouse.up();
 assert.equal(await control.getAttribute('data-events'),'1');
 let p=await control.evaluate(e=>e.value);
 assert(p.pinned);closeTo(p.x,.66);closeTo(p.y,.46);
 await control.locator('select').selectOption('4');
 let zoom=await control.evaluate(e=>e.value);assert.deepEqual(zoom,{...p,zoom:4});
 await mouseAt(.42,.40);await page.mouse.down();await mouseAt(.3,.52);await page.keyboard.press('Escape');await page.mouse.up();
 assert.deepEqual(await control.evaluate(e=>e.value),zoom);
 await surface.press('Shift+ArrowRight');
 closeTo((await control.evaluate(e=>e.value)).x,p.x+.12);
 await surface.press('Escape');assert.equal((await control.evaluate(e=>e.value)).pinned,false);
 await control.getByRole('button',{name:'Reset',exact:true}).click();
 assert.deepEqual(await control.evaluate(e=>e.value),{x:.5,y:.5,pinned:false,zoom:2});
 const phone=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const mobile=await open(phone);const mb=await mobile.surface.boundingBox();assert(mb);
 await mobile.page.touchscreen.tap(mb.x+mb.width*.55,mb.y+mb.height*.48);
 const hot=await mobile.control.evaluate(e=>e.value);assert(hot.pinned);closeTo(hot.x,.55);closeTo(hot.y,.48);
 assert.equal(await mobile.page.evaluate(()=>document.documentElement.scrollWidth),390);
 assert.equal(await mobile.control.locator('.lens').evaluate(e=>getComputedStyle(e).animationName),'none');
 assert.deepEqual(errors,[]);
 console.log('Proof Loupe: direct hover, precise drag and tap, pin, zoom, cancel, keyboard, reset and 390px reduced motion passed.');
} finally {await browser?.close();server?.kill();}
