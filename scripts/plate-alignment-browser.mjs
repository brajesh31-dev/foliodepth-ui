import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const port=Number(process.env.FOLIODEPTH_PLATE_PORT??4398);
const base=process.env.FOLIODEPTH_URL??`http://127.0.0.1:${port}/`;
const host=process.env.FOLIODEPTH_URL?null:spawn(process.execPath,['scripts/serve.mjs'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
const errors=[];
let browser;
async function open(context){
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(base+'components/plate-alignment-grid/demo.html');
 await page.waitForFunction(()=>[...document.querySelectorAll('fd-plate-alignment-grid img')].every(i=>i.naturalWidth>0));
 const widget=page.locator('fd-plate-alignment-grid'), grip=widget.getByRole('button',{name:'Align overlay plate'});
 await grip.scrollIntoViewIfNeeded();
 await widget.evaluate(e=>{window.plateEvents=[];e.addEventListener('platealignmentchange',event=>window.plateEvents.push(event.detail));});
 return {page,widget,grip,value:()=>widget.evaluate(e=>e.value)};
}
try {
 for(let i=0;i<40;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===39)throw e;}await new Promise(r=>setTimeout(r,75));}
 browser=await chromium.launch({headless:true,executablePath:process.env.FOLIODEPTH_CHROMIUM||undefined,args:['--no-sandbox']});
 const desktop=await open(await browser.newContext({viewport:{width:1340,height:1050}}));
 const {page,widget,grip,value}=desktop;
 const r=await grip.boundingBox();
 const x=r.x+r.width/2,y=r.y+r.height/2;
 assert.deepEqual(await value(),{x:7,y:-5,angle:4});
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+r.width*.08,y-r.height*.03,{steps:7});
 assert.deepEqual(await value(),{x:7,y:-5,angle:4});
 assert.equal(await widget.locator('[data-preview]').count(),1);
 await page.keyboard.press('Escape');await page.mouse.up();
 assert.deepEqual(await value(),{x:7,y:-5,angle:4});
 assert.equal(await page.evaluate(()=>window.plateEvents.length),0);
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+r.width*.08,y-r.height*.03,{steps:7});await page.mouse.up();
 assert(Math.abs((await value()).x-15)<.4);
 assert.equal(await page.evaluate(()=>window.plateEvents[0].source),'pointer');
 const current=await value();
 await grip.press('Shift+ArrowLeft');
 assert(Math.abs((await value()).x-(current.x-2))<.0011);
 await grip.press('Alt+ArrowRight');
 assert.equal((await value()).angle,4.25);
 await widget.getByRole('button',{name:'Rotate counterclockwise'}).click();
 assert.equal((await value()).angle,4);
 await widget.getByRole('slider',{name:'Overlay strength'}).press('Home');
 assert.equal(await widget.locator('.overlay').evaluate(e=>getComputedStyle(e).opacity),'0');
 assert.match(await page.locator('#registration').textContent(),/"angle": 4/);
 await widget.getByRole('button',{name:'Zero offsets'}).click();
 assert.deepEqual(await value(),{x:0,y:0,angle:0});
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const mobile=await open(context),box=await mobile.grip.boundingBox(),cdp=await context.newCDPSession(mobile.page);
 const start={x:Math.round(box.x+box.width*.5),y:Math.round(box.y+box.height*.35)};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+25,y:start.y+17}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert((await mobile.value()).x>7);
 assert.equal(await mobile.widget.locator('.status').evaluate(e=>e.getAnimations().length),0);
 assert.equal(await mobile.page.evaluate(()=>document.documentElement.scrollWidth),390);
 assert.deepEqual(errors,[]);
 console.log('Plate Alignment Grid: confirmed drag preview, Escape, nudge, rotation, opacity, touch and reduced motion.');
}finally{await browser?.close();host?.kill();}
