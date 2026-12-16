const MIN = .08;
const INITIAL = Object.freeze({x:.17,y:.19,width:.66,height:.62});
const finite = (n, fallback) => Number.isFinite(n) ? n : fallback;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi,n));

export function normalizeCrop(value = {}) {
  const width=clamp(finite(value?.width,INITIAL.width),MIN,1);
  const height=clamp(finite(value?.height,INITIAL.height),MIN,1);
  return {x:clamp(finite(value?.x,INITIAL.x),0,1-width),y:clamp(finite(value?.y,INITIAL.y),0,1-height),width,height};
}
export function adjustCrop(value, mode, dx, dy) {
  const p=normalizeCrop(value);
  dx=finite(dx,0); dy=finite(dy,0);
  if (mode === 'move') return normalizeCrop({...p,x:p.x+dx,y:p.y+dy});
  if (mode !== 'resize') return p;
  return {...p,width:clamp(p.width+dx,MIN,1-p.x),height:clamp(p.height+dy,MIN,1-p.y)};
}
export function fitAspect(value, targetRatio, imageRatio) {
  const p=normalizeCrop(value);
  const r=targetRatio/imageRatio;
  if (!Number.isFinite(r)||r<=0) return p;
  const width=Math.min(1,r);
  const height=Math.min(1,1/r);
  if (width<MIN || height<MIN) return p;
  const k=Math.min(1,Math.max(p.width/width,p.height/height,MIN/width,MIN/height));
  return normalizeCrop({x:p.x+(p.width-width*k)/2,y:p.y+(p.height-height*k)/2,width:width*k,height:height*k});
}
const Base = globalThis.HTMLElement ?? class {};
const same = (a,b) => ['x','y','width','height'].every(k=>Math.abs(a[k]-b[k])<1e-7);

export class CropFrame extends Base {
  #value={...INITIAL}; #preview=null; #gesture=null; #stage; #mask; #frame; #readout; #slot; #anim;
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`
      <style>
      :host{display:block;color:#38291c;--crop-accent:#f0d29a;--crop-paper:#f1e4cb;font:inherit}
      .board{margin:0;padding:clamp(8px,1.7vw,18px);background:var(--crop-paper);border:1px solid #b79458;border-radius:4px}
      .stage{position:relative;isolation:isolate;background:#27251c;min-height:3rem}
      ::slotted(img){display:block;width:100%;height:auto;pointer-events:none;user-select:none}
      .mask,.frame{position:absolute;left:var(--x);top:var(--y);width:var(--w);height:var(--h);box-sizing:border-box}
      .mask{z-index:1;pointer-events:none;box-shadow:0 0 0 120vmax #17140db0;clip-path:none}
      .cutout{position:absolute;inset:0;overflow:hidden;pointer-events:none}
      .frame{z-index:2;outline:1px solid var(--crop-accent);box-shadow:0 0 0 1px #291e14;pointer-events:none}
      .grid{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,transparent 32.9%,#ffefd26e 33%,transparent 33.4%,transparent 66.2%,#ffefd26e 66.4%,transparent 66.8%),linear-gradient(transparent 32.9%,#ffefd26e 33%,transparent 33.4%,transparent 66.2%,#ffefd26e 66.4%,transparent 66.8%)}
      .move{position:absolute;inset:0;border:0;width:100%;height:100%;background:transparent;cursor:grab}
      .resize{position:absolute;right:0;bottom:0;width:44px;height:44px;transform:translate(35%,35%);border:0;color:#24180e;background:transparent;cursor:nwse-resize;z-index:1}
      .resize::after{content:'↘';display:grid;place-items:center;position:absolute;top:10px;left:10px;width:24px;height:24px;background:var(--crop-accent);border:1px solid #392a1b;box-shadow:0 2px 4px #21170a94;border-radius:3px;font:700 16px system-ui}
      .move,.resize{padding:0;pointer-events:auto;touch-action:none}
      .move:active{cursor:grabbing}.move:focus-visible{outline:3px solid white;outline-offset:-3px}.resize:focus-visible{outline:2px solid white;outline-offset:-3px}
      .toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:8px 13px;margin-top:12px}
      .toolbar button,.toolbar select{font:inherit;min-height:44px;background:#fff8e8;color:#38291c;border:1px solid #916b3c;border-radius:4px;padding:0 8px}
      .toolbar button:focus-visible,.toolbar select:focus-visible{outline:2px solid #935520;outline-offset:2px}
      .readout{font-size:.84rem;font-variant-numeric:tabular-nums}
      .hint{font-size:.85rem;line-height:1.42;margin:8px 0 0}
      @media(forced-colors:active){.frame{outline-color:Highlight}.move:focus-visible,.resize:focus-visible{outline-color:Highlight}}
      </style>
      <figure class="board">
       <div class="stage" part="surface">
        <slot></slot><div class="cutout"><div class="mask"></div></div>
        <div class="frame" part="frame">
         <div class="grid" aria-hidden="true"></div>
         <button class="move" type="button" aria-label="Move crop" aria-describedby="crop-help"></button>
         <button class="resize" type="button" aria-label="Resize from bottom-right corner" aria-describedby="crop-help"></button>
        </div>
       </div>
       <div class="toolbar">
        <label>Fit ratio <select aria-label="Fit aspect ratio"><option value="">Choose…</option><option value="1">Square</option><option value="0.8">Portrait 4:5</option><option value="1.5">Landscape 3:2</option></select></label>
        <button class="reset" type="button">Reset</button>
        <output class="readout" aria-live="polite" aria-atomic="true"></output>
       </div>
       <p id="crop-help" class="hint">Drag inside the frame to move it. Drag the corner to resize. Both controls support arrow keys (Shift for larger steps); Escape cancels a drag. Scroll the page from outside the frame.</p>
      </figure>`;
    const q=s=>root.querySelector(s);
    this.#stage=q('.stage');this.#mask=q('.mask');this.#frame=q('.frame');this.#readout=q('output');this.#slot=q('slot');
    for(const mode of ['move','resize']){
      const handle=q('.'+mode);
      handle.addEventListener('pointerdown',e=>{
        if(this.#gesture||!e.isPrimary||e.button!==0)return;
        const rect=this.#stage.getBoundingClientRect();
        if(!rect.width||!rect.height)return;
        this.#gesture={id:e.pointerId,handle,mode,rect,x:e.clientX,y:e.clientY,value:this.value};
        handle.setPointerCapture(e.pointerId);
        handle.focus({preventScroll:true});
      });
      handle.addEventListener('pointermove',e=>{
        if(this.#gesture?.id!==e.pointerId)return;
        this.#preview=this.#pose(e);this.#render();
      });
      handle.addEventListener('pointerup',e=>{
        if(this.#gesture?.id!==e.pointerId)return;
        const next=this.#pose(e);this.#gesture=null;this.#preview=null;this.#commit(next);
      });
      for(const event of ['pointercancel','lostpointercapture'])handle.addEventListener(event,e=>{if(this.#gesture?.id===e.pointerId)this.#cancel();});
      handle.addEventListener('keydown',e=>{
        if(e.key==='Escape'&&this.#gesture){e.preventDefault();this.#cancel();return;}
        if(this.#gesture)return;
        const step=e.shiftKey?.05:.01;
        const dir=new Map([['ArrowLeft',[-step,0]],['ArrowRight',[step,0]],['ArrowUp',[0,-step]],['ArrowDown',[0,step]]]).get(e.key);
        if(!dir)return;
        e.preventDefault();this.#commit(adjustCrop(this.#value,mode,...dir));
      });
    }
    q('select').addEventListener('change',e=>{
      const image=this.#slot.assignedElements().find(x=>x.localName==='img');
      const ratio=image?.naturalWidth&&image.naturalHeight ? image.naturalWidth/image.naturalHeight : this.#stage.clientWidth/this.#stage.clientHeight;
      this.#cancel();this.#commit(fitAspect(this.#value,Number(e.target.value),ratio));e.target.value='';
    });
    q('.reset').addEventListener('click',()=>{this.#cancel();this.#commit({...INITIAL});});
  }
  static get observedAttributes(){return ['label'];}
  attributeChangedCallback(){this.#stage?.setAttribute('aria-label',this.getAttribute('label')||'Image crop');this.#stage?.setAttribute('role','group');}
  connectedCallback(){this.attributeChangedCallback();this.#announce();this.#render();}
  disconnectedCallback(){this.#cancel();this.#anim?.cancel();}
  get value(){return {...this.#value};}
  set value(next){this.#cancel();this.#value=normalizeCrop(next);this.#announce();this.#render();}
  #pose(e){
    const g=this.#gesture;
    return adjustCrop(g.value,g.mode,(e.clientX-g.x)/g.rect.width,(e.clientY-g.y)/g.rect.height);
  }
  #cancel(){
    const g=this.#gesture;this.#gesture=null;this.#preview=null;
    if(g?.handle.hasPointerCapture(g.id))g.handle.releasePointerCapture(g.id);
    this.#render();
  }
  #commit(next){
    const changed=!same(next,this.#value);this.#value=next;this.#render();
    if(!changed)return;
    this.#announce();
    this.#anim?.cancel();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.#anim=this.#frame.animate([{outlineWidth:'3px'},{outlineWidth:'1px'}],{duration:220,easing:'ease-out'});
    }
    this.dispatchEvent(new CustomEvent('cropframechange',{detail:this.value,bubbles:true,composed:true}));
  }
  #announce(){
    const {x,y,width,height}=this.#value;
    const pct=n=>String(Math.round(n*100));
    this.#readout.value=`${pct(width)}% × ${pct(height)}% · Left ${pct(x)}%, top ${pct(y)}%`;
  }
  #render(){
    const {x,y,width,height}=this.#preview??this.#value;
    for(const el of [this.#mask,this.#frame]) {
      el.style.setProperty('--x',`${x*100}%`);el.style.setProperty('--y',`${y*100}%`);
      el.style.setProperty('--w',`${width*100}%`);el.style.setProperty('--h',`${height*100}%`);
    }
  }
}
if(globalThis.customElements&&!customElements.get('fd-crop-frame'))customElements.define('fd-crop-frame',CropFrame);
