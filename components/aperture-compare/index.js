/* Aperture Compare · FolioDepth UI · Copyright (c) 2026 Brajesh Kumar · MIT */
export function normalizePosition(value){
 if(value===null||value===''||!Number.isFinite(Number(value)))return 50;
 return Math.min(100,Math.max(0,Math.round(Number(value))));
}
export function pointerPosition(pointerX,left,width){return width>0?normalizePosition((pointerX-left)*100/width):50;}
const style=`
:host{display:block;--ap-position:50%;--ap-y:50%;--ap-metal:#e8d5aa;--ap-color:#192520;color:var(--ap-metal);font:600 12px system-ui,sans-serif}
*{box-sizing:border-box}.stage{position:relative;aspect-ratio:var(--ap-ratio,4/3);overflow:hidden;border-radius:var(--ap-radius,8px);isolation:isolate;background:var(--ap-color);border:1px solid #e8d5aa5c;touch-action:pan-y;cursor:ew-resize;user-select:none}
:host([disabled]) .stage{cursor:default}.plane{position:absolute;inset:0;pointer-events:none}.plane:first-child{z-index:0}.before{z-index:1;clip-path:inset(0 calc(100% - var(--ap-position)) 0 0)}::slotted(img),::slotted(picture),::slotted(svg){display:block;width:100%;height:100%;object-fit:cover;pointer-events:none;user-select:none}
.split{position:absolute;z-index:2;left:var(--ap-position);top:0;bottom:0;width:2px;pointer-events:none;transform:translateX(-50%);background:linear-gradient(0deg,#c2a77e99,#fff0bf,#bd9c6a99);box-shadow:0 0 13px #19170fcc}
.split::before,.split::after{position:absolute;width:48px;height:9px;background:repeating-linear-gradient(90deg,#f3e1ad8c 0 1px,transparent 1px 6px);content:"";left:-24px}
.split::before{top:14px}.split::after{bottom:14px}
.handle{display:grid;place-content:center;position:absolute;top:clamp(24px,var(--ap-y),calc(100% - 24px));left:50%;transform:translate(-50%,-50%);min-width:42px;height:42px;border:1px solid #e7d0a8;background:linear-gradient(135deg,#c8ae7c,#8b724a);border-radius:50%;box-shadow:0 6px 14px #13160eb0,inset 0 0 0 3px #e4ca9980;color:#1a1f17;font:700 17px monospace}
[data-held] .handle{transform:translate(-50%,-50%) scale(.89)}
.flash{position:absolute;left:var(--ap-position);top:clamp(18px,var(--ap-y),calc(100% - 18px));width:92px;height:92px;pointer-events:none;z-index:3;border:1px solid #fae1a3;border-radius:50%;opacity:0;transform:translate(-50%,-50%) scale(.32)}
[data-pulse] .flash{animation:stamp .34s cubic-bezier(.14,.67,.21,.94) both}
@keyframes stamp{from{opacity:.92;transform:translate(-50%,-50%) scale(.4)}to{opacity:0;transform:translate(-50%,-50%) scale(1.1)}}
input{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;z-index:4;margin:0}
.stage:focus-within .handle{outline:2px solid #fff9de;outline-offset:4px}
.legend{display:flex;justify-content:space-between;gap:8px;padding-top:10px;letter-spacing:.1em;font:600 10px monospace}
.legend output{color:#f4e8bb}
@media(prefers-reduced-motion:reduce){.flash,.handle{animation:none!important;transition:none!important}}
`;
const Base=globalThis.HTMLElement??class {};
export class ApertureCompare extends Base {
 static observedAttributes=['value','disabled','label','before-label','after-label'];
 #scope;#stage;#range;#meter;#before;#after;#motion;#active=null;#quiet;
 connectedCallback(){
  if(this.#scope)return;
  const root=this.shadowRoot??this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${style}</style><div class="stage"><div class="plane"><slot name="after"></slot></div><div class="plane before"><slot name="before"></slot></div><div class="split" aria-hidden="true"><span class="handle">⇆</span></div><span class="flash" aria-hidden="true"></span><input type="range" min="0" max="100" value="50"></div><div class="legend"><span class="before-label"></span><output></output><span class="after-label"></span></div>`;
  this.#stage=root.querySelector('.stage');this.#range=root.querySelector('input');this.#meter=root.querySelector('output');this.#before=root.querySelector('.before-label');this.#after=root.querySelector('.after-label');
  this.#scope=new AbortController();const signal=this.#scope.signal;
  this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
  this.#stage.addEventListener('pointerdown',e=>this.#begin(e),{signal});
  this.#stage.addEventListener('pointermove',e=>this.#drag(e),{signal});
  this.#stage.addEventListener('pointerup',e=>this.#end(e,true),{signal});
  this.#stage.addEventListener('pointercancel',e=>this.#end(e,false),{signal});
  this.#stage.addEventListener('lostpointercapture',e=>this.#end(e,false),{signal});
  this.#range.addEventListener('input',()=>this.#write(this.#range.value,true),{signal});
  this.#range.addEventListener('change',()=>this.#settle(),{signal});
  this.#render();
 }
 disconnectedCallback(){this.#scope?.abort();this.#scope=null;this.#active=null;clearTimeout(this.#quiet);}
 attributeChangedCallback(){if(this.#stage)this.#render();}
 get value(){return normalizePosition(this.getAttribute('value'));}
 set value(v){this.setAttribute('value',String(normalizePosition(v)));}
 get disabled(){return this.hasAttribute('disabled');}
 set disabled(v){this.toggleAttribute('disabled',Boolean(v));}
 #render(){
  const value=this.value;
  this.style.setProperty('--ap-position',value+'%');
  this.#range.value=String(value);this.#range.disabled=this.disabled;
  this.#range.setAttribute('aria-label',this.getAttribute('label')||'Image reveal');
  this.#range.setAttribute('aria-valuetext',value+' percent revealed');
  this.#meter.value=value+'%';
  this.#before.textContent=this.getAttribute('before-label')||'BEFORE';
  this.#after.textContent=this.getAttribute('after-label')||'AFTER';
 }
 #write(v,user){
  const n=normalizePosition(v);if(n===this.value)return;
  this.value=n;if(user)this.dispatchEvent(new CustomEvent('aperturechange',{detail:{value:n},bubbles:true,composed:true}));
 }
 #drag(e){
  if(this.#active?.id!==e.pointerId||this.disabled)return;
  const r=this.#stage.getBoundingClientRect();
  if(r.height>0)this.style.setProperty('--ap-y',Math.max(9,Math.min(91,(e.clientY-r.top)*100/r.height))+'%');
  this.#write(pointerPosition(e.clientX,r.left,r.width),true);
 }
 #begin(e){
  if(!e.isPrimary||e.button!==0||this.disabled||this.#active)return;
  this.#active={id:e.pointerId,initial:this.value};
  this.#stage.setPointerCapture(e.pointerId);this.#stage.setAttribute('data-held','');
  this.#range.focus({preventScroll:true});this.#drag(e);
 }
 #end(e,commit){
  if(this.#active?.id!==e.pointerId)return;
  const initial=this.#active.initial;this.#active=null;this.#stage.removeAttribute('data-held');
  if(this.#stage.hasPointerCapture(e.pointerId))this.#stage.releasePointerCapture(e.pointerId);
  if(!commit)this.#write(initial,true);else this.#settle();
 }
 #settle(){
  if(this.#motion?.matches)return;
  this.#stage.removeAttribute('data-pulse');void this.#stage.offsetWidth;
  this.#stage.setAttribute('data-pulse','');clearTimeout(this.#quiet);
  this.#quiet=setTimeout(()=>this.#stage?.removeAttribute('data-pulse'),340);
 }
}
if(globalThis.customElements&&!customElements.get('fd-aperture-compare'))customElements.define('fd-aperture-compare',ApertureCompare);
