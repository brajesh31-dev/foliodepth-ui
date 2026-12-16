const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
const rounded=(value,fallback)=>{
  const n=typeof value==='number' ? value : typeof value==='string'&&value.trim()?Number(value):NaN;
  return Number.isFinite(n)?Math.trunc(n):fallback;
};
export const normalizePageCount=(value=10)=>limit(rounded(value,10),1,400);
const padded=pageCount=>4*Math.ceil(normalizePageCount(pageCount)/4);
const inPrint=(pages,number)=>number>=1&&number<=pages?number:null;
const sheetIn=(value,pageCount)=>limit(rounded(value,1),1,padded(pageCount)/4);
const readerIn=(value,pageCount)=>limit(rounded(value,1),1,padded(pageCount));

export function imposeSheet(pageCount,sheet=1,side='front') {
  const count=normalizePageCount(pageCount), end=padded(count), offset=(sheetIn(sheet,count)-1)*2;
  const pair=side==='back'?[2+offset,end-1-offset]:[end-offset,1+offset];
  return pair.map(n=>inPrint(count,n));
}
export function readerSpread(pageCount,page=1) {
  const count=normalizePageCount(pageCount), current=readerIn(page,count), left=current-current%2;
  return [left,left+1].map(n=>inPrint(count,n));
}

const Base=globalThis.HTMLElement??class {};
export class BookletImposition extends Base {
  static observedAttributes=['page-count'];
  #count=10; #sheet=1; #side='front'; #view='printer'; #reader=1; #root; #surface; #sheetSelect; #countInput; #status; #gesture; #animation; #document; #turnFrom; #motion;
  constructor(){
    super();
    const shadow=this.attachShadow({mode:'open'});this.#root=shadow;
    shadow.innerHTML=`
    <style>
     :host{display:block;--booklet-paper:#fff6de;--booklet-ink:#33302a;--booklet-rule:#bdab8d;--booklet-desk:#eee2cd;--booklet-accent:#8a3a29;--booklet-pattern:none;color:var(--booklet-ink)}
     *{box-sizing:border-box}.plate{margin:0;background:var(--booklet-desk);border:1px solid var(--booklet-rule);padding:clamp(10px,2vw,22px)}
     .bar,.foot,.controls{display:flex;flex-wrap:wrap;gap:7px 12px;align-items:center}.bar{justify-content:space-between;margin-bottom:10px}
     .bar>p,.eyebrow{color:var(--booklet-accent);font:700 .69rem/1.5 ui-monospace,monospace;letter-spacing:.075em;margin:0;text-transform:uppercase}
     .controls{margin-top:11px}.controls label,.bar label{display:flex;gap:6px;align-items:center;font-size:.81rem;font-weight:700}
     .buttons{display:flex;flex-wrap:wrap;gap:4px}.buttons button,.controls select,.bar input{min-height:44px;min-width:44px;border:1px solid var(--booklet-rule);padding:4px 9px;background:#fff7e5;color:var(--booklet-ink);font:inherit;font-size:.82rem;border-radius:2px}
     .buttons button{cursor:pointer}.buttons button[aria-pressed=true]{border-color:var(--booklet-accent);background:#f4ddc4;color:#7b2c1c;font-weight:750}
     .buttons button[aria-disabled=true]{opacity:.55;cursor:default}.bar input{width:68px}
     :is(button,input,select,[tabindex]):focus-visible{outline:2px solid var(--booklet-accent);outline-offset:2px}
     .surface{position:relative;isolation:isolate;background:#d8c5a8;border:1px solid var(--booklet-rule);padding:clamp(9px,2.5vw,27px);cursor:ew-resize;touch-action:pan-y;user-select:none;perspective:900px}
     .document{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:min(100%,43rem);margin:auto;border:1px solid #85684e;box-shadow:0 2px 5px #573a1a4d;transform-origin:50% 54%}
     .surface[data-pulling] .document{will-change:transform}
     .leaf{position:relative;display:grid;grid-template-rows:auto 1fr auto;align-items:start;min-height:clamp(105px,32vw,245px);padding:clamp(7px,2.1vw,21px);background:var(--booklet-paper);min-width:0;text-align:center}
     .leaf:nth-child(2){border-left:1px dashed #85684e}
     .leaf::before{content:'';position:absolute;inset:24px 14% 22px;background:var(--booklet-pattern) center/contain no-repeat;opacity:.20;pointer-events:none}
     .leaf[data-blank]{background:#f4e7cf}.leaf[data-blank]::before{background:none}
     .leaf[data-outside]{background:#eee2cc;outline:1px dashed #a5896b;outline-offset:-5px}
     .leaf[data-outside]::before{display:none}
     .leaf span{position:relative;color:#744831;font:650 .63rem/1.35 ui-monospace,monospace;text-transform:uppercase;letter-spacing:.075em}
     .leaf strong{position:relative;align-self:center;font:italic clamp(1.8rem,6vw,4.2rem)/.96 Georgia,serif;letter-spacing:-.055em;color:#78402f;overflow-wrap:anywhere}
     .surface[data-view=reader] .document{width:min(96%,35rem);border-bottom:4px solid #9f7f5c}
     .surface[data-view=reader] .leaf{border-bottom:1px solid #8d745f}
     .surface[data-view=reader] .leaf:nth-child(2){border-left:2px solid #ad9172}
     .foot{justify-content:space-between;margin-top:8px;color:#604632;font-size:.82rem}
     output{font-weight:650;line-height:1.5}.help{margin:8px 0 0;font-size:.82rem;line-height:1.5;color:#5e4732}
     [hidden]{display:none!important}
     @media(forced-colors:active){:is(button,input,select,[tabindex]):focus-visible{outline-color:Highlight}.leaf[data-blank],.leaf[data-outside]{outline:1px dashed CanvasText}}
    </style>
    <figure class="plate">
      <div class="bar">
        <p>Print planning / saddle stitch</p>
        <label>Logical pages <input type="number" min="1" max="400" step="1" value="10" aria-label="Logical pages"></label>
        <div class="buttons" role="group" aria-label="View">
          <button type="button" data-view="printer" aria-pressed="true">Printer view</button><button type="button" data-view="reader" aria-pressed="false">Reader view</button>
        </div>
      </div>
      <div class="surface" tabindex="0" role="group" aria-label="Booklet sheet viewer" aria-describedby="sheet-help" part="surface">
        <div class="document" aria-label="Current page pair">
          <div class="leaf" role="group"><span class="position"></span><strong></strong><span class="annotation"></span></div>
          <div class="leaf" role="group"><span class="position"></span><strong></strong><span class="annotation"></span></div>
        </div>
      </div>
      <div class="controls" data-controls="printer">
        <div class="buttons" role="group" aria-label="Sheet navigation"><button type="button" data-sheet-move="-1">Previous sheet</button><button type="button" data-sheet-move="1">Next sheet</button></div>
        <label>Sheet <select aria-label="Sheet"></select></label>
        <div class="buttons" role="group" aria-label="Sheet side"><button type="button" data-side="front" aria-pressed="true">Front</button><button type="button" data-side="back" aria-pressed="false">Back</button></div>
      </div>
      <div class="controls" data-controls="reader" hidden>
        <div class="buttons" role="group" aria-label="Reader navigation"><button type="button" data-reader-move="-1">Previous opening</button><button type="button" data-reader-move="1">Next opening</button></div>
      </div>
      <figcaption class="foot"><output aria-live="polite" aria-atomic="true"></output><span class="eyebrow">View only · no printer settings</span></figcaption>
      <p id="sheet-help" class="help">Swipe or use Left and Right to browse. Press Space to turn the flat sheet. Reader view shows the openings after folding.</p>
    </figure>`;
    this.#surface=shadow.querySelector('.surface');this.#document=shadow.querySelector('.document');this.#sheetSelect=shadow.querySelector('select');
    this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
    this.#countInput=shadow.querySelector('input');this.#status=shadow.querySelector('output');
    for(const b of shadow.querySelectorAll('button')) b.addEventListener('click',()=>{
      const d=b.dataset;if(b.getAttribute('aria-disabled')==='true')return;
      if(d.view)this.#setView(d.view,'button');
      else if(d.side)this.#setSide(d.side,'button');
      else if(d.sheetMove)this.#move(+d.sheetMove,'button');
      else if(d.readerMove)this.#move(+d.readerMove,'button');
    });
    this.#sheetSelect.addEventListener('change',()=>this.#setSheet(this.#sheetSelect.value,'select'));
    this.#countInput.addEventListener('change',()=>this.#setCount(this.#countInput.value,'select'));
    this.#surface.addEventListener('keydown',e=>{
      if(e.target!==this.#surface)return;
      const {key}=e;
      if(key==='ArrowLeft'||key==='ArrowRight'){e.preventDefault();this.#move(key==='ArrowLeft'?-1:1,'keyboard');}
      else if((key===' '||key==='Enter')&&this.#view==='printer'){e.preventDefault();this.#setSide(this.#side==='front'?'back':'front','keyboard');}
      else if(key==='Home'||key==='End'){
        e.preventDefault();
        if(this.#view==='printer')this.#setSheet(key==='Home'?1:padded(this.#count)/4,'keyboard');
        else this.#setReader(key==='Home'?1:padded(this.#count),'keyboard');
      }else if(key==='Escape'&&this.#gesture){e.preventDefault();this.#cancelSwipe(true);}
    });
    this.#surface.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||this.#gesture)return;
      this.#animation?.cancel();
      this.#gesture={id:e.pointerId,x:e.clientX,y:e.clientY,axis:null,pose:null};this.#surface.setPointerCapture(e.pointerId);
    });
    this.#surface.addEventListener('pointermove',e=>{
      const g=this.#gesture;if(!g||g.id!==e.pointerId)return;
      const dx=e.clientX-g.x,dy=e.clientY-g.y;
      if(!g.axis&&Math.hypot(dx,dy)>=7)g.axis=Math.abs(dx)>Math.abs(dy)*1.3?'horizontal':'vertical';
      if(g.axis!=='horizontal'||this.#motion.matches)return;
      const stretch=limit(dx*.33,-48,48), turn=limit(-dx*.15,-17,17);
      g.pose=`translate3d(${stretch.toFixed(2)}px,0,0) rotateY(${turn.toFixed(2)}deg)`;
      this.#surface.setAttribute('data-pulling','');
      this.#document.style.transform=g.pose;
    });
    this.#surface.addEventListener('pointerup',e=>{
      const g=this.#gesture;if(g?.id!==e.pointerId)return;
      const dx=e.clientX-g.x,dy=e.clientY-g.y;
      const commit=g.axis!=='vertical'&&Math.abs(dx)>=25&&Math.abs(dx)>Math.abs(dy)*1.3;
      this.#cancelSwipe(!commit);
      if(!commit)return;
      const before=this.#view==='printer'?this.#sheet:this.#reader;
      this.#turnFrom=g.pose;
      this.#move(dx>0?-1:1,'pointer');
      if(before===(this.#view==='printer'?this.#sheet:this.#reader))this.#settle(g.pose);
      this.#turnFrom=undefined;
    });
    for(const type of ['pointercancel','lostpointercapture'])this.#surface.addEventListener(type,e=>{if(this.#gesture?.id===e.pointerId)this.#cancelSwipe(true);});
    this.#render();
  }
  disconnectedCallback(){this.#cancelSwipe();this.#animation?.cancel();}
  attributeChangedCallback(name,oldValue,newValue){if(name==='page-count'&&oldValue!==newValue)this.#setCount(newValue);}
  get pageCount(){return this.#count;}
  set pageCount(value){this.#setCount(value);}
  get sheet(){return this.#sheet;}
  set sheet(value){this.#setSheet(value);}
  get side(){return this.#side;}
  set side(value){this.#setSide(value);}
  get view(){return this.#view;}
  set view(value){this.#setView(value);}
  get readerPage(){return this.#reader;}
  set readerPage(value){this.#setReader(value);}
  get value(){
    return {pageCount:this.#count,paddedCount:padded(this.#count),sheet:this.#sheet,sheetCount:padded(this.#count)/4,
      side:this.#side,view:this.#view,readerPage:this.#reader,pages:this.#view==='printer'?imposeSheet(this.#count,this.#sheet,this.#side):readerSpread(this.#count,this.#reader)};
  }
  #setCount(value,source){
    const next=normalizePageCount(value),changed=next!==this.#count;
    this.#count=next;this.#sheet=sheetIn(this.#sheet,next);this.#reader=readerIn(this.#reader,next);this.#render();
    if(changed&&source)this.#emit(source,'fold');
  }
  #setSheet(value,source){
    const next=sheetIn(value,this.#count);if(next===this.#sheet)return;
    const backwards=next<this.#sheet;this.#sheet=next;this.#render();
    if(source)this.#emit(source,backwards?'previous':'next');
  }
  #setReader(value,source){
    const next=readerIn(value,this.#count);if(next===this.#reader)return;
    const backwards=next<this.#reader;this.#reader=next;this.#render();
    if(source)this.#emit(source,backwards?'previous':'next');
  }
  #setSide(value,source){
    if((value!=='front'&&value!=='back')||value===this.#side)return;
    this.#side=value;this.#render();if(source)this.#emit(source,'turn');
  }
  #setView(value,source){
    if((value!=='printer'&&value!=='reader')||value===this.#view)return;
    this.#view=value;this.#render();if(source)this.#emit(source,'fold');
  }
  #move(direction,source){
    if(this.#view==='printer'){this.#setSheet(this.#sheet+direction,source);return;}
    const index=Math.floor(this.#reader/2), next=index+direction;
    this.#setReader(next<=0?1:next*2,source);
  }
  #cancelSwipe(animate=false){
    const g=this.#gesture;this.#gesture=undefined;
    if(!g)return;
    this.#surface.removeAttribute('data-pulling');this.#document.style.removeProperty('transform');
    if(this.#surface.hasPointerCapture(g.id))this.#surface.releasePointerCapture(g.id);
    if(animate)this.#settle(g.pose);
  }
  #settle(from,opacity=1){
    if(!from||this.#motion.matches)return;
    this.#animation?.cancel();
    this.#animation=this.#document.animate([{transform:from,opacity},{transform:'none',opacity:1}],{duration:175,easing:'cubic-bezier(.19,.8,.32,1)'});
  }
  #emit(source,motion){
    const direction=motion==='previous'?-1:1;
    this.#settle(this.#turnFrom||(motion==='fold'?'scaleX(.95)':motion==='turn'?'rotateY(-10deg)':'translateX('+direction*7+'px)'),.87);
    this.dispatchEvent(new CustomEvent('bookletimpositionchange',{bubbles:true,composed:true,detail:{...this.value,source}}));
  }
  #render(){
    const v=this.value, reader=v.view==='reader';
    this.#countInput.value=String(v.pageCount);
    if(this.#sheetSelect.options.length!==v.sheetCount){
      const options=[];
      for(let i=1;i<=v.sheetCount;i++){
        const o=document.createElement('option');o.value=String(i);
        o.textContent=`Sheet ${i}${i===1?' · outermost':i===v.sheetCount?' · innermost':''}`;options.push(o);
      }
      this.#sheetSelect.replaceChildren(...options);
    }
    this.#sheetSelect.value=String(v.sheet);
    this.#root.querySelector('[data-controls="printer"]').hidden=reader;
    this.#root.querySelector('[data-controls="reader"]').hidden=!reader;
    this.#surface.dataset.view=v.view;
    this.#surface.setAttribute('aria-label',reader?'Booklet reader opening viewer':'Booklet sheet viewer');
    for(const b of this.#root.querySelectorAll('button[data-view],button[data-side]'))
      b.setAttribute('aria-pressed',String(b.dataset.view===v.view||b.dataset.side===v.side));
    for(const [selector,off] of [['[data-sheet-move="-1"]',v.sheet===1],['[data-sheet-move="1"]',v.sheet===v.sheetCount],
      ['[data-reader-move="-1"]',v.readerPage===1],['[data-reader-move="1"]',v.readerPage===v.paddedCount]])
      this.#root.querySelector(selector).setAttribute('aria-disabled',String(off));
    const before=Math.floor(v.readerPage/2)*2;
    for(const [i,n] of v.pages.entries()){
      const leaf=this.#root.querySelectorAll('.leaf')[i], edge=reader&&(before+i===0||before+i>v.paddedCount), label=n!==null?`Page ${n}`:edge?'Outside cover':'Blank padding';
      leaf.toggleAttribute('data-blank',n===null&&!edge);leaf.toggleAttribute('data-outside',edge);
      leaf.setAttribute('aria-label',`${i?'Right':'Left'}: ${label}`);
      leaf.querySelector('.position').textContent=i?'Right page':'Left page';
      leaf.querySelector('strong').textContent=n===null?'—':String(n).padStart(2,'0');
      leaf.querySelector('.annotation').textContent=label;
    }
    const context=reader?`Reader opening ${Math.floor(v.readerPage/2)+1} of ${v.paddedCount/2+1}`:`Sheet ${v.sheet} of ${v.sheetCount} · ${v.side}`;
    this.#status.textContent=`${context} · ${v.pageCount} logical pages, ${v.paddedCount-v.pageCount} blank padding`;
  }
}
if(globalThis.customElements&&!customElements.get('fd-booklet-imposition'))customElements.define('fd-booklet-imposition',BookletImposition);
