const finite = n => Number.isFinite(n) ? n : 0;
const bounded = (n,max) => Math.round(Math.max(-max,Math.min(max,finite(n)))*1000)/1000 || 0;
export function normalizeAlignment(value={}) {
  return {x:bounded(value?.x,25),y:bounded(value?.y,25),angle:bounded(value?.angle,12)};
}
export function alignBy(value,delta={}) {
  const base=normalizeAlignment(value);
  return normalizeAlignment({x:base.x+finite(delta?.x),y:base.y+finite(delta?.y),angle:base.angle+finite(delta?.angle)});
}
export function projectPointer(start,dx,dy,width,height) {
  return alignBy(start,{
    x:Number.isFinite(width)&&width>0?finite(dx)/width*100:0,
    y:Number.isFinite(height)&&height>0?finite(dy)/height*100:0
  });
}

const Base=globalThis.HTMLElement??class {};
const same=(a,b)=>a.x===b.x&&a.y===b.y&&a.angle===b.angle;

export class PlateAlignmentGrid extends Base {
  #value=normalizeAlignment(); #preview; #drag; #stage; #grip; #readout; #opacity; #settle;
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`
      <style>
      :host{display:block;color:#33251b;--plate-paper:#ebdbb9;--plate-ink:#33251b;--plate-rule:#805538;--plate-accent:#fbd79b}
      .board{margin:0;padding:clamp(8px,2vw,18px);background:var(--plate-paper);border:1px solid var(--plate-rule);border-radius:5px}
      .stage{position:relative;aspect-ratio:3/4;isolation:isolate;background:#eadab5;overflow:hidden;border:1px solid #36251b80}
      .layer{position:absolute;inset:0;pointer-events:none}
      .overlay{transform:translate(var(--x,0%),var(--y,0%)) rotate(var(--angle,0deg));opacity:var(--strength,.74);mix-blend-mode:multiply}
      ::slotted(img){display:block;width:100%;height:100%;object-fit:fill;pointer-events:none;user-select:none}
      .grip{position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;cursor:grab;touch-action:none}
      .grip:active{cursor:grabbing}.grip:focus-visible{outline:3px solid #922f15;outline-offset:-4px}
      .status{position:absolute;bottom:9px;left:9px;padding:5px 8px;background:#31241b;color:#fff5e1;border-radius:2px;font:600 .75rem ui-monospace,monospace;pointer-events:none;text-transform:uppercase;letter-spacing:.09em}
      .stage[data-preview] .status{background:var(--plate-accent);color:#302217}
      .tools{margin-top:11px;display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px}
      .tools button{min-width:44px;min-height:44px;padding:0 9px;font:inherit;background:#fff6dd;color:var(--plate-ink);border:1px solid var(--plate-rule);border-radius:3px}
      .tools input{accent-color:#7e3a23;max-width:95px;min-height:44px}
      .tools label{display:flex;align-items:center;gap:5px}
      .nudge{display:flex;gap:3px;flex-wrap:wrap}
      button:focus-visible,input:focus-visible{outline:2px solid #922f15;outline-offset:2px}
      .info{margin:8px 0 0;line-height:1.45;font-size:.86em}
      output{display:block;margin-top:6px;min-height:1.3em;font:600 .8em ui-monospace,monospace}
      @media(forced-colors:active){button:focus-visible,input:focus-visible,.grip:focus-visible{outline-color:Highlight}}
      </style>
      <figure class="board">
       <div class="stage" part="plate">
        <div class="layer"><slot name="reference"></slot></div>
        <div class="layer overlay"><slot name="overlay"></slot></div>
        <button class="grip" type="button" aria-label="Align overlay plate" aria-describedby="help"></button>
        <span class="status" aria-hidden="true">Registered value</span>
       </div>
       <div class="tools">
        <div class="nudge" role="group" aria-label="Nudge overlay">
         <button type="button" data-x="-1" aria-label="Nudge left">←</button><button type="button" data-x="1" aria-label="Nudge right">→</button>
         <button type="button" data-y="-1" aria-label="Nudge up">↑</button><button type="button" data-y="1" aria-label="Nudge down">↓</button>
        </div>
        <div class="nudge" role="group" aria-label="Rotate overlay">
         <button type="button" data-angle="-1" aria-label="Rotate counterclockwise">↶</button><button type="button" data-angle="1" aria-label="Rotate clockwise">↷</button>
        </div>
        <label>Overlay <input type="range" min="0" max="100" value="74" aria-label="Overlay strength"></label>
        <button type="button" class="zero">Zero offsets</button>
       </div>
       <output aria-live="polite" aria-atomic="true"></output>
       <p id="help" class="info">Drag the upper ink plate to align the corner marks. Arrows nudge, Shift makes a larger step, and Alt + Left or Right rotates. Escape cancels a drag.</p>
      </figure>`;
    this.#stage=root.querySelector('.stage');this.#grip=root.querySelector('.grip');
    this.#readout=root.querySelector('output');this.#opacity=root.querySelector('input');
    this.#grip.addEventListener('pointerdown',e=>{
      if(this.#drag||!e.isPrimary||e.button!==0)return;
      const rect=this.#stage.getBoundingClientRect();
      this.#grip.setPointerCapture(e.pointerId);this.#grip.focus({preventScroll:true});
      this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY,width:rect.width,height:rect.height};
    });
    this.#grip.addEventListener('pointermove',e=>{
      const d=this.#drag;if(!d||e.pointerId!==d.id)return;
      this.#preview=projectPointer(this.#value,e.clientX-d.x,e.clientY-d.y,d.width,d.height);this.#render();
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])this.#grip.addEventListener(type,e=>{
      if(this.#drag?.id===e.pointerId)this.#finish(type==='pointerup');
    });
    this.#grip.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&this.#drag){e.preventDefault();this.#finish(false);return;}
      if(this.#drag||!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key))return;
      const step=e.shiftKey?2:.25;
      const dir={ArrowLeft:{x:-step},ArrowRight:{x:step},ArrowUp:{y:-step},ArrowDown:{y:step}};
      if(e.altKey&&!('x' in dir[e.key]))return;
      e.preventDefault();
      this.#commit(alignBy(this.#value,e.altKey?{angle:dir[e.key].x}:dir[e.key]),'keyboard');
    });
    for(const button of root.querySelectorAll('button[data-x],button[data-y],button[data-angle]')){
      button.addEventListener('click',()=>{
        this.#finish(false);
        this.#commit(alignBy(this.#value,{x:Number(button.dataset.x)*.25,y:Number(button.dataset.y)*.25,angle:Number(button.dataset.angle)*.25}),'button');
      });
    }
    root.querySelector('.zero').addEventListener('click',()=>{this.#finish(false);this.#commit(normalizeAlignment(),'reset');});
    this.#opacity.addEventListener('input',()=>this.#stage.style.setProperty('--strength',String(this.#opacity.valueAsNumber/100)));
    this.#render();this.#announce();
  }
  disconnectedCallback(){this.#finish(false);this.#settle?.cancel();}
  get value(){return {...this.#value};}
  set value(next){this.#finish(false);this.#value=normalizeAlignment(next);this.#render();this.#announce();}
  #render(){
    const p=this.#preview??this.#value;
    this.#stage.style.setProperty('--x',p.x+'%');
    this.#stage.style.setProperty('--y',p.y+'%');
    this.#stage.style.setProperty('--angle',p.angle+'deg');
    this.#stage.toggleAttribute('data-preview',Boolean(this.#preview));
    this.#stage.querySelector('.status').textContent=this.#preview?'Preview · release to set':'Registered value';
  }
  #announce(){
    const {x,y,angle}=this.#value;
    this.#readout.textContent=`X ${x.toFixed(2)}%, Y ${y.toFixed(2)}%, Rotation ${angle.toFixed(2)}°`;
  }
  #finish(commit){
    if(!this.#drag)return;
    const id=this.#drag.id, next=this.#preview;
    this.#drag=undefined;this.#preview=undefined;
    if(this.#grip.hasPointerCapture(id))this.#grip.releasePointerCapture(id);
    if(commit&&next)this.#commit(next,'pointer');else this.#render();
  }
  #commit(next,source){
    const changed=!same(this.#value,next);
    this.#value=next;this.#render();
    if(!changed)return;
    this.#announce();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      this.#settle?.cancel();
      this.#settle=this.#stage.querySelector('.status').animate([{opacity:.55},{opacity:1}],{duration:150,easing:'ease-out'});
    }
    this.dispatchEvent(new CustomEvent('platealignmentchange',{bubbles:true,composed:true,detail:{...this.#value,source}}));
  }
}
if(globalThis.customElements&&!customElements.get('fd-plate-alignment-grid'))customElements.define('fd-plate-alignment-grid',PlateAlignmentGrid);
