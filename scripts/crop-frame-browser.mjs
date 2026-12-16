import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const port=Number(process.env.FOLIODEPTH_CROP_PORT??4388);
const base=process.env.FOLIODEPTH_URL??`http://127.0.0.1:${port}/`;
const host=process.env.FOLIODEPTH_URL?null:spawn(process.execPath,['scripts/serve.mjs'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser; const errors=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const near=(a,b,eps=.02)=>assert(Math.abs(a-b)<eps,`Expected ${b}, got ${a}`);
async function open(context){
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.url());});
 await page.goto(base+'components/crop-frame/demo.html');
 await page.waitForFunction(()=>document.querySelector('fd-crop-frame img')?.naturalWidth>0&&Boolean(customElements.get('fd-crop-frame')));
 const widget=page.locator('fd-crop-frame');
 const stage=widget.locator('.stage'),move=widget.getByRole('button',{name:'Move crop'}),resize=widget.getByRole('button',{name:/Resize from/});
 await move.scrollIntoViewIfNeeded();
 return {page,widget,stage,move,resize,read:()=>widget.evaluate(e=>e.value)};
}
try {
 for(let i=0;i<40;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===39)throw e;}await wait(75);}
 browser=await chromium.launch({headless:true,executablePath:process.env.FOLIODEPTH_CHROMIUM||undefined,args:['--no-sandbox']});
 const desktop=await open(await browser.newContext({viewport:{width:1366,height:1000}}));
 const {page,stage,move,resize,widget,read}=desktop;
 const box=await stage.boundingBox(), mb=await move.boundingBox();assert(box&&mb);
 await widget.evaluate(e=>{e.dataset.events='0';e.addEventListener('cropframechange',()=>e.dataset.events=String(Number(e.dataset.events)+1));});
 let a=await read();const x=mb.x+mb.width*.5,y=mb.y+mb.height*.4;
 await page.mouse.move(x,y);await page.mouse.down();
 await page.mouse.move(x+box.width*.09,y+box.height*.06,{steps:8});
 assert.deepEqual(await read(),a);assert.equal(await widget.getAttribute('data-events'),'0');
 await page.mouse.up();let b=await read();
 near(b.x,a.x+.09);near(b.y,a.y+.06);assert.equal(b.width,a.width);
 assert.equal(await widget.getAttribute('data-events'),'1');
 await move.press('Shift+ArrowLeft');let c=await read();near(c.x,b.x-.05,.001);
 await resize.press('ArrowLeft');let d=await read();near(d.width,c.width-.01,.001);assert.equal(d.x,c.x);
 await widget.getByRole('combobox',{name:'Fit aspect ratio'}).selectOption('1');
 let square=await read();near(square.width*.75/square.height,1,1e-9);
 await move.scrollIntoViewIfNeeded();const next=await move.boundingBox();
 await page.mouse.move(next.x+next.width*.5,next.y+next.height*.5); await page.mouse.down();
 await page.mouse.move(next.x+next.width*.34,next.y+next.height*.34,{steps:6});
 await page.keyboard.press('Escape');await page.mouse.up();assert.deepEqual(await read(),square);
 assert.match(await page.locator('#crop-coordinates').textContent(),/"width"/);
 const phone=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const mob=await open(phone);let m1=await mob.read();const mx=await mob.move.boundingBox();
 const cdp=await phone.newCDPSession(mob.page);
 const start={x:mx.x+mx.width*.5,y:mx.y+mx.height*.45};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+22,y:start.y+13}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert((await mob.read()).x>m1.x);
 assert.equal(await mob.page.evaluate(()=>document.documentElement.scrollWidth),390);
 assert.equal(await mob.widget.locator('.frame').evaluate(e=>e.getAnimations().length),0);
 assert.deepEqual(errors,[]);
 console.log('Crop Frame: desktop direct motion, keyboard resize, real aspect fit, cancel, mobile touch, and reduced motion passed.');
}finally{await browser?.close();host?.kill();}
