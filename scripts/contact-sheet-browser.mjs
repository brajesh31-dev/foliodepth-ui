import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const port=Number(process.env.FOLIODEPTH_SHEET_PORT??4389);
const base=process.env.FOLIODEPTH_URL??`http://127.0.0.1:${port}/`;
const host=process.env.FOLIODEPTH_URL?null:spawn(process.execPath,['scripts/serve.mjs'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const startup=['woodcut-block','ink-roller','folded-stock','letterpress-clip'];
const errors=[];
async function setup(context){
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(base+'components/contact-sheet-sorter/demo.html');
 const sheet=page.locator('fd-contact-sheet-sorter');
 await sheet.locator('.grip').nth(3).waitFor();
 await sheet.evaluate(e=>{window.changes=[];e.addEventListener('sheetorderchange',ev=>window.changes.push(ev.detail));});
 const position=async i=>{
   const r=await sheet.locator('.grip').nth(i).boundingBox();
   return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};
 };
 return {page,sheet,position,order:()=>sheet.evaluate(e=>e.items.map(item=>item.id))};
}
try{
 for(let i=0;i<40;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===39)throw e;}await new Promise(r=>setTimeout(r,75));}
 browser=await chromium.launch({headless:true,executablePath:process.env.FOLIODEPTH_CHROMIUM||undefined,args:['--no-sandbox']});
 const d=await setup(await browser.newContext({viewport:{width:1440,height:1200}}));
 const a=await d.position(0), b=await d.position(2);
 await d.page.mouse.move(a.x,a.y);await d.page.mouse.down();
 await d.page.mouse.move(b.x,b.y,{steps:8});
 assert.deepEqual(await d.order(),startup);
 assert.equal(await d.sheet.locator('[data-target]').count(),1);
 await d.page.keyboard.press('Escape');await d.page.mouse.up();
 assert.deepEqual(await d.order(),startup);
 assert.equal(await d.page.evaluate(()=>window.changes.length),0);
 await d.page.mouse.move(a.x,a.y);await d.page.mouse.down();await d.page.mouse.move(b.x,b.y,{steps:8});await d.page.mouse.up();
 assert.deepEqual(await d.order(),['ink-roller','folded-stock','woodcut-block','letterpress-clip']);
 assert.equal(await d.page.evaluate(()=>window.changes[0].source),'pointer');
 await d.sheet.getByRole('button',{name:/Reorder Woodcut block/}).press('Home');
 assert.deepEqual(await d.order(),startup);
 assert.match(await d.sheet.evaluate(e=>e.shadowRoot.activeElement.getAttribute('aria-label')),/position 1/);
 await d.sheet.getByRole('button',{name:'Move Woodcut block later'}).click();
 assert.deepEqual(await d.order(),['ink-roller','woodcut-block','folded-stock','letterpress-clip']);
 assert.deepEqual(await d.page.evaluate(()=>window.changes.map(e=>e.source)),['pointer','keyboard','buttons']);
 const context=await browser.newContext({viewport:{width:390,height:900},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const m=await setup(context);
 await m.sheet.locator('.grip').first().scrollIntoViewIfNeeded();
 const p=await m.position(0),q=await m.position(1);
 assert(p.y>0&&q.y<900);
 const cdp=await context.newCDPSession(m.page);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[q]});
 assert.equal(await m.sheet.locator('.float').count(),1);
 assert.equal(await m.sheet.locator('.float').evaluate(e=>e.getAnimations().length),0);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.deepEqual(await m.order(),['ink-roller','woodcut-block','folded-stock','letterpress-clip']);
 assert.equal(await m.page.evaluate(()=>document.documentElement.scrollWidth),390);
 assert.deepEqual(errors,[]);
 console.log('Contact Sheet Sorter: pointer preview and cancellation, mouse and touch commits, focus, and keyboard/buttons passed.');
}finally{await browser?.close();host?.kill();}
