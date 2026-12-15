import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const port=Number(process.env.FOLIODEPTH_COMPANION_PORT??4370);
const base=process.env.FOLIODEPTH_URL??`http://127.0.0.1:${port}/`;
const server=process.env.FOLIODEPTH_URL?null:spawn(process.execPath,['scripts/serve.mjs'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
const which=process.argv[2]??'all';let browser;const errors=[];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const open=async (context,id)=>{
 const p=await context.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(String(r.status())+' '+r.url());});
 await p.goto(base+'components/'+id+'/demo.html');
 await p.waitForFunction(id=>!!customElements.get('fd-'+id),id);
 await p.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth));
 return p;
};
try{
 for(let i=0;i<40;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===39)throw e;}await sleep(75);}
 browser=await chromium.launch({headless:true,executablePath:process.env.FOLIODEPTH_CHROMIUM||undefined,args:['--no-sandbox']});
 const wide=await browser.newContext({viewport:{width:1280,height:900}});
 const narrow=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 if(which==='all'||which==='aperture-compare'){
  const desktop=await open(wide,'aperture-compare');
  const control=desktop.locator('fd-aperture-compare');
  const box=await control.locator('.stage').boundingBox();assert(box);
  await desktop.mouse.move(box.x+box.width*.31,box.y+box.height*.48);
  await desktop.mouse.down();await desktop.mouse.move(box.x+box.width*.81,box.y+box.height*.53,{steps:14});
  assert.equal(await control.evaluate(e=>e.value),81);
  await desktop.mouse.up();
  await control.locator('input').press('Home');assert.equal(await control.evaluate(e=>e.value),0);
  await control.locator('input').press('End');assert.equal(await control.evaluate(e=>e.value),100);
  await control.evaluate(e=>e.disabled=true);await desktop.mouse.click(box.x+box.width*.32,box.y+box.height*.48);
  assert.equal(await control.evaluate(e=>e.value),100);
  const phone=await open(narrow,'aperture-compare'), widget=phone.locator('fd-aperture-compare');
  assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),390);
  const bb=await widget.locator('.stage').boundingBox();assert(bb);
  await phone.touchscreen.tap(bb.x+bb.width*.28,bb.y+bb.height*.62);assert.equal(await widget.evaluate(e=>e.value),28);
  assert.equal(await widget.locator('.flash').evaluate(e=>getComputedStyle(e).animationName),'none');
  console.log('Aperture Compare: pointer follows the hand, keyboard bounds, disabled, 390px touch and reduced motion passed.');
 }
 if(which==='all'||which==='print-fan'){
  const desktop=await open(wide,'print-fan');const control=desktop.locator('fd-print-fan');
  const card=control.locator('article').nth(1);const stage=await control.locator('.rail').boundingBox();const b=await card.boundingBox();assert(stage&&b);
  const x=b.x+b.width*.51,y=b.y+b.height*.40;
  await desktop.mouse.move(x,y);await desktop.mouse.down();
  await desktop.mouse.move(x-stage.width*.34,y,{steps:12});
  assert.match(await card.evaluate(e=>getComputedStyle(e).transform),/matrix/);
  await desktop.mouse.up();await desktop.waitForFunction(()=>document.querySelector('fd-print-fan').index===2);
  await control.getByRole('region').press('Home');assert.equal(await control.evaluate(e=>e.index),0);
  await control.getByRole('region').press('End');assert.equal(await control.evaluate(e=>e.index),3);
  await control.getByRole('button',{name:'Previous print'}).click();assert.equal(await control.evaluate(e=>e.index),2);
  await desktop.waitForTimeout(390);
  const c=await control.locator('article').nth(2).boundingBox();assert(c);
  const px=c.x+c.width*.55,py=c.y+c.height*.36;
  await desktop.mouse.move(px,py);await desktop.mouse.down();await desktop.mouse.move(px+24,py,{steps:8});await desktop.waitForTimeout(100);await desktop.mouse.up();
  assert.equal(await control.evaluate(e=>e.index),2,'short release springs back');
  const phone=await open(narrow,'print-fan');assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),390);
  await phone.getByRole('button',{name:'Next print'}).tap();assert.equal(await phone.locator('fd-print-fan').evaluate(e=>e.index),2);
  assert.equal(await phone.locator('article').nth(2).evaluate(e=>getComputedStyle(e).transitionDuration),'0s');
  console.log('Print Fan: real drag commits, small pull cancels, native navigation and 390px touch/reduced motion passed.');
 }
 assert.deepEqual(errors,[]);
}finally{await browser?.close();server?.kill();}
