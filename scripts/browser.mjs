import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const port=Number(process.env.FOLIODEPTH_PORT??4286);
const base=process.env.FOLIODEPTH_URL??`http://127.0.0.1:${port}/`;
const server=process.env.FOLIODEPTH_URL?null:spawn(process.execPath,['scripts/serve.mjs'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
const route='components/scroll-card-stack/demo.html';
const errors=[];
let browser;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
function observe(page){page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.status()+' '+r.url());});}
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===49)throw e;}await pause(75);}
 browser=await chromium.launch({headless:true,executablePath:process.env.FOLIODEPTH_CHROMIUM||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1340,height:910}});
 observe(page);
 await page.goto(new URL(route,base).href);
 await page.waitForFunction(()=>document.querySelector('fd-scroll-card-stack').cardCount===4);
 await page.waitForFunction(()=>[...document.images].every(e=>e.complete&&e.naturalWidth>0));
 const pos=async n=>page.locator('article').nth(n).evaluate(e=>({transform:getComputedStyle(e).transform,opacity:Number(getComputedStyle(e).opacity),top:e.getBoundingClientRect().top}));
 assert.equal((await pos(3)).opacity,0);
 await page.mouse.move(550,530);await page.mouse.wheel(0,780);
 await page.waitForFunction(()=>document.querySelector('article').style.getPropertyValue('--sstack-scale')<1);
 const earlier=await pos(0);
 assert(earlier.opacity>.95,'first image settles on scroll');
 await page.locator('fd-scroll-card-stack').evaluate(x=>x.showCard(3));
 await page.waitForFunction(()=>document.querySelector('fd-scroll-card-stack').activeIndex===3);
 const atEnd=await pos(3);assert(atEnd.opacity>.95,'last card enters');
 assert.equal(await page.locator('[slot=heading]').evaluate(e=>getComputedStyle(e).opacity),'1','background heading stays visible');
 assert((await pos(0)).top<atEnd.top,'older card rests above the newest');
 await page.getByRole('button',{name:'Show card 2'}).focus();
 await page.getByRole('button',{name:'Show card 2'}).press('Enter');
 await page.waitForFunction(()=>document.querySelector('fd-scroll-card-stack').activeIndex===1);
 assert((await pos(3)).opacity<.05,'later card unwinds when scrolling back');
 const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 observe(phone);await phone.goto(new URL(route,base).href);
 assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),390);
 await phone.locator('fd-scroll-card-stack').evaluate(x=>x.showCard(2));
 await phone.waitForFunction(()=>document.querySelector('fd-scroll-card-stack').activeIndex===2);
 const calm=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 observe(calm);await calm.goto(new URL(route,base).href);
 assert.equal(await calm.evaluate(()=>document.documentElement.scrollWidth),390);
 await calm.waitForFunction(()=>document.querySelector('fd-scroll-card-stack').cardCount===4);
 assert.equal(await calm.locator('fd-scroll-card-stack').getAttribute('data-active'),null);
 assert.equal(await calm.locator('article').last().evaluate(e=>getComputedStyle(e).transform),'none');
 assert.equal(await calm.locator('article').last().evaluate(e=>getComputedStyle(e).opacity),'1');
 assert.deepEqual(errors,[]);
 console.log('Live entry: four images loaded; wheel, ordered depth, reversed scroll, keyboard jump, 390px and reduced-motion grid verified.');
}finally{await browser?.close();server?.kill();}
