const finite=(value,fallback)=>{
  const n=typeof value==='number'?value:typeof value==='string'&&value.trim()?Number(value):NaN;
  return Number.isFinite(n)?n:fallback;
};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const normalizeCaptionWidth=(value=65)=>Math.round(clamp(finite(value,65),30,100));
export const normalizeCaptionBudget=(value=4)=>Math.round(clamp(finite(value,4),1,12));
export const normalizeCaptionText=value=>typeof value==='string'?value.replace(/\r\n?/g,'\n').slice(0,3000):'';

export function projectCaptionWidth(start,delta,available){
  const width=normalizeCaptionWidth(start);
  if(!Number.isFinite(delta)||!Number.isFinite(available)||available<=0||delta===0)return width;
  const next=clamp(width+100*delta/available,30,100), tick=Math.round(next/5)*5;
  return normalizeCaptionWidth(Math.abs(tick-next)<1.15?tick:next);
}

const Base=globalThis.HTMLElement??class {};
const linesText=count=>count===1?'1 line':`${count} lines`;

export class CaptionFitGauge extends Base {
  #text=''; #width=65; #budget=4; #metrics={lineCount:0,measuredWidth:0};
  #root; #deck; #column; #caption; #grip; #range; #budgetInput; #textInput; #readout; #announce; #signal; #observer; #drag; #preview; #frame=0; #pulse;
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});this.#root=root;
    root.innerHTML=`
     <style>
      :host{display:block;--caption-paper:#fff7e6;--caption-ink:#2d2924;--caption-rule:#bcaa92;--caption-accent:#893827;--caption-board:#efe3cb;--caption-font:Georgia,serif;--caption-text-size:17px;color:var(--caption-ink)}
      *{box-sizing:border-box}.work{display:grid;grid-template-columns:minmax(0,1.21fr) minmax(15rem,.79fr);gap:clamp(12px,2.5vw,24px);align-items:start}
      .press,.editor{border:1px solid var(--caption-rule);background:var(--caption-board);padding:clamp(11px,2.2vw,23px);min-width:0}
      .editor{background:var(--caption-paper)}.eyebrow,.chip{margin:0 0 8px;color:var(--caption-accent);font:750 .67rem/1.35 ui-monospace,monospace;letter-spacing:.105em;text-transform:uppercase}
      h2{font:italic 1.95rem/.98 Georgia,serif;letter-spacing:-.046em;margin:0 0 13px}
      .proof{margin:0 0 1px;border:1px solid var(--caption-rule);background:#e4d6be}
      .proof:empty{display:none}::slotted(img){width:100%;height:auto;display:block;user-select:none;-webkit-user-drag:none}
      .ruler{display:flex;justify-content:space-between;border-block:1px solid var(--caption-rule);margin:8px 0 0;padding:4px 0;color:#674730;font:650 .6rem ui-monospace,monospace}
      .deck{position:relative;min-width:0;background:#f7eed9;min-height:90px}
      .column{position:relative;width:var(--width,65%);min-height:90px;background:var(--caption-paper);border-right:1px solid #9a5b42}
      .caption{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;padding:12px 22px 12px 9px;font-family:var(--caption-font);font-size:var(--caption-text-size);line-height:24px;box-sizing:border-box}
      .column[data-overflow]{box-shadow:inset -2px 0 var(--caption-accent)}
      .grip{position:absolute;inset:0 -7px 0 auto;width:44px;min-height:44px;border:0;background:none;padding:0;touch-action:none;cursor:ew-resize;display:grid;justify-items:end;align-items:start;height:100%}
      .grip span{display:grid;place-items:center;margin-top:5px;min-height:34px;min-width:18px;background:#f1dfbf;border:1px solid #a67351;color:#733425;font:700 13px ui-monospace,monospace;box-shadow:0 1px 3px #57361549}
      .column[data-preview] .grip span{color:#fff8df;background:var(--caption-accent);border-color:var(--caption-accent)}
      :is(input,textarea,button):focus-visible{outline:2px solid var(--caption-accent);outline-offset:2px}.grip:focus-visible{outline-offset:-3px}
      .group{display:grid;gap:8px;min-width:0}.group+.group{margin-top:12px}.group label{font-weight:720;font-size:.86rem}
      .group textarea,.group input[type=number]{width:100%;padding:6px 8px;border:1px solid var(--caption-rule);background:#fffaee;color:var(--caption-ink);font:inherit}
      textarea{min-height:92px;resize:vertical}.group input[type=range]{width:100%;min-height:44px;accent-color:var(--caption-accent);margin:0}.group input[type=number]{max-width:84px;min-height:44px}
      .report{margin:13px 0 0;border-top:1px solid var(--caption-rule);padding-top:10px}.report output{display:block;font-weight:700;font-size:.91rem;line-height:1.5}.report[data-overflow] output{color:#7e2c1e}
      .help{margin:8px 0 0;font-size:.8rem;line-height:1.58;color:#664c37}
      .sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
      [hidden]{display:none!important}
      @media(max-width:650px){.work{grid-template-columns:minmax(0,1fr)}}
      @media(forced-colors:active){.grip span{border-color:ButtonText}.column[data-overflow],:is(input,textarea,button):focus-visible{outline-color:Highlight}}
     </style>
     <div class="work">
      <section class="press" aria-label="Caption proof">
       <p class="eyebrow">Type proof / live column</p>
       <div class="proof" hidden><slot name="proof"></slot></div>
       <div class="ruler" aria-hidden="true"><span>0</span><span>¼</span><span>½</span><span>¾</span><span>FULL</span></div>
       <div class="deck">
        <div class="column" part="column">
         <p class="caption" part="caption"></p>
         <button type="button" class="grip" aria-label="Resize caption column" aria-describedby="caption-help"><span aria-hidden="true">↔</span></button>
        </div>
       </div>
       <p class="help" id="caption-help">Drag the edge or use arrow keys. Hold Shift for wider steps. Escape cancels the drag.</p>
      </section>
      <section class="editor" aria-label="Caption editor">
       <p class="eyebrow">Editorial fitting</p><h2>Set the caption.</h2>
       <div class="group"><label for="caption-text">Caption text</label><textarea id="caption-text" maxlength="3000" rows="4" placeholder="Enter the caption to measure"></textarea></div>
       <div class="group"><label for="caption-width">Column width</label><input id="caption-width" type="range" min="30" max="100" step="1" value="65"></div>
       <div class="group"><label for="caption-budget">Line budget</label><input id="caption-budget" type="number" min="1" max="12" step="1" value="4"></div>
       <div class="report"><p class="chip" aria-hidden="true">Committed column</p><output aria-label="Caption fit" aria-live="off"></output></div>
       <span class="sr" role="status" aria-atomic="true"></span>
      </section>
     </div>`;
    this.#deck=root.querySelector('.deck');this.#column=root.querySelector('.column');this.#caption=root.querySelector('.caption');
    this.#grip=root.querySelector('.grip');this.#range=root.querySelector('input[type=range]');this.#budgetInput=root.querySelector('input[type=number]');
    this.#textInput=root.querySelector('textarea');this.#readout=root.querySelector('output');this.#announce=root.querySelector('.sr');
    const proof=root.querySelector('.proof'),slot=proof.querySelector('slot');
    slot.addEventListener('slotchange',()=>{proof.hidden=slot.assignedElements().length===0;});
    this.#textInput.addEventListener('input',()=>this.#setText(this.#textInput.value,'form'));
    this.#textInput.addEventListener('change',()=>{this.#announce.textContent=this.#report(this.#metrics);});
    this.#range.addEventListener('input',()=>this.#setWidth(this.#range.value,'form'));
    this.#budgetInput.addEventListener('change',()=>this.#setBudget(this.#budgetInput.value,'form'));
    this.#grip.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||this.#drag)return;
      const width=this.#deck.getBoundingClientRect().width;if(!width)return;
      this.#grip.setPointerCapture(e.pointerId);this.#grip.focus({preventScroll:true});
      this.#drag={id:e.pointerId,x:e.clientX,width,start:this.#width};
    });
    this.#grip.addEventListener('pointermove',e=>{
      const d=this.#drag;if(!d||d.id!==e.pointerId||(!d.active&&Math.abs(e.clientX-d.x)<3))return;
      d.active=true;this.#preview=projectCaptionWidth(d.start,e.clientX-d.x,d.width);
      this.#paintPreview();
    });
    this.#grip.addEventListener('pointerup',e=>{
      if(this.#drag?.id!==e.pointerId)return;
      const next=this.#preview;this.#clearDrag();
      if(next!==undefined)this.#setWidth(next,'pointer');else this.#update();
    });
    for(const type of ['pointercancel','lostpointercapture'])this.#grip.addEventListener(type,e=>{
      if(this.#drag?.id===e.pointerId){this.#clearDrag();this.#update();}
    });
    this.#grip.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&this.#drag){e.preventDefault();this.#clearDrag();this.#update();return;}
      if(this.#drag||!['ArrowLeft','ArrowDown','ArrowRight','ArrowUp','Home','End'].includes(e.key))return;
      e.preventDefault();
      const direction=['ArrowLeft','ArrowDown'].includes(e.key)?-1:1;
      this.#setWidth(e.key==='Home'?30:e.key==='End'?100:this.#width+direction*(e.shiftKey?5:1),'keyboard');
    });
    this.#update();
  }
  connectedCallback(){
    if(globalThis.ResizeObserver&&!this.#observer){
      let lastWidth=-1;
      this.#observer=new ResizeObserver(entries=>{
        const width=entries[0]?.contentRect.width;
        if(width===lastWidth)return;
        lastWidth=width;
        if(this.#drag)this.#clearDrag();
        this.#update();
      });
      this.#observer.observe(this.#deck);
    }
    this.#update();
    this.#signal=new AbortController();
    document.fonts?.addEventListener('loadingdone',()=>{if(!this.#drag)this.#update();},{signal:this.#signal.signal});
  }
  disconnectedCallback(){
    this.#clearDrag();this.#observer?.disconnect();this.#observer=undefined;this.#signal?.abort();this.#pulse?.cancel();
  }
  get text(){return this.#text;}
  set text(value){this.#setText(value);}
  get width(){return this.#width;}
  set width(value){this.#setWidth(value);}
  get lineBudget(){return this.#budget;}
  set lineBudget(value){this.#setBudget(value);}
  get value(){
    const {lineCount,measuredWidth}=this.#metrics;
    return {text:this.#text,width:this.#width,lineBudget:this.#budget,lineCount,overflow:lineCount>this.#budget,overflowLines:Math.max(0,lineCount-this.#budget),measuredWidth};
  }
  #setText(value,source){
    this.#clearDrag();
    const next=normalizeCaptionText(value),changed=next!==this.#text;
    this.#text=next;if(this.#textInput.value!==next)this.#textInput.value=next;
    // A final zero-width character materializes the otherwise empty last line after a terminal newline.
    this.#caption.textContent=next.endsWith('\n')?next+'\u200b':next;
    this.#update();if(source&&changed)this.#emit('text',source,false);
  }
  #setWidth(value,source){
    this.#clearDrag();
    const next=normalizeCaptionWidth(value),changed=next!==this.#width;
    this.#width=next;this.#update();
    if(source&&changed){
      if(source==='pointer'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        this.#pulse?.cancel();this.#pulse=this.#grip.firstElementChild.animate([{opacity:.56},{opacity:1}],{duration:150,easing:'ease-out'});
      }
      this.#emit('width',source,true);
    }
  }
  #setBudget(value,source){
    this.#clearDrag();
    const next=normalizeCaptionBudget(value),changed=next!==this.#budget;
    this.#budget=next;this.#update();if(source&&changed)this.#emit('budget',source,true);
  }
  #clearDrag(){
    const drag=this.#drag;this.#drag=undefined;this.#preview=undefined;
    if(this.#frame){cancelAnimationFrame(this.#frame);this.#frame=0;}
    if(drag&&this.#grip.hasPointerCapture(drag.id))this.#grip.releasePointerCapture(drag.id);
  }
  #measure(){
    const style=getComputedStyle(this.#caption);
    const px=n=>parseFloat(n)||0, rect=this.#caption.getBoundingClientRect();
    const height=Math.max(0,rect.height-px(style.paddingTop)-px(style.paddingBottom));
    const width=Math.max(0,rect.width-px(style.paddingLeft)-px(style.paddingRight));
    return {lineCount:this.#text&&width?Math.round(height/24):0,measuredWidth:Math.round(width*10)/10};
  }
  #report(metrics,pct=this.#width){
    const count=metrics.lineCount,overflow=count-this.#budget;
    return `${linesText(count)} / ${this.#budget} max · ${pct}% width · ${overflow>0?linesText(overflow)+' over':'fits'}`;
  }
  #renderReadout(metrics,pct,preview){
    const overflow=metrics.lineCount>this.#budget;
    const report=this.#root.querySelector('.report');
    this.#column.toggleAttribute('data-overflow',overflow);report.toggleAttribute('data-overflow',overflow);
    this.#readout.textContent=this.#report(metrics,pct);
    report.querySelector('.chip').textContent=preview?'Column preview · release to set':'Committed column';
  }
  #update(){
    this.#column.style.setProperty('--width',`${this.#width}%`);
    this.#column.removeAttribute('data-preview');this.#range.value=String(this.#width);this.#budgetInput.value=String(this.#budget);
    this.#grip.setAttribute('aria-description',`Committed width ${this.#width} percent`);
    this.#metrics=this.#measure();this.#renderReadout(this.#metrics,this.#width,false);
  }
  #paintPreview(){
    if(this.#frame)return;
    this.#frame=requestAnimationFrame(()=>{
      this.#frame=0;
      if(this.#preview===undefined)return;
      this.#column.setAttribute('data-preview','');this.#column.style.setProperty('--width',`${this.#preview}%`);
      this.#renderReadout(this.#measure(),this.#preview,true);
    });
  }
  #emit(action,source,announce){
    if(announce)this.#announce.textContent=this.#report(this.#metrics);
    this.dispatchEvent(new CustomEvent('captionfitchange',{bubbles:true,composed:true,detail:{...this.value,action,source}}));
  }
}
if(globalThis.customElements&&!customElements.get('fd-caption-fit-gauge'))customElements.define('fd-caption-fit-gauge',CaptionFitGauge);
