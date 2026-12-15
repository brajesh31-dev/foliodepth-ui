/* Print Fan · FolioDepth UI · Copyright (c) 2026 Brajesh Kumar · MIT */
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const safe=n=>Number.isFinite(Number(n))?Number(n):0;
export function clampIndex(value,count){return clamp(Math.trunc(safe(value)),0,Math.max(0,Math.trunc(safe(count))-1));}
export function releaseStep(distance,velocity,width){
 const w=Math.max(80,safe(width)),d=safe(distance)/w,v=safe(velocity);
 if(Math.abs(d)>.24)return d<0?1:-1;
 if(Math.abs(d)>.055&&Math.abs(v)>.62&&Math.sign(d)===Math.sign(v))return d<0?1:-1;
 return 0;
}
const style=`
:host{display:block;--pf-paper:#e9d9a7;--pf-bg:#17271e;color:var(--pf-paper)}
*{box-sizing:border-box}
.rail{position:relative;aspect-ratio:var(--pf-ratio,16/9);min-height:242px;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at center,#344637,var(--pf-bg));border:1px solid #dace9b54;border-radius:9px;touch-action:pan-y;cursor:grab;user-select:none}
.rail:focus-visible{outline:2px solid #f4e5b1;outline-offset:4px}.rail[data-held]{cursor:grabbing}
.backplate{position:absolute;inset:9% 5%;display:grid;align-content:center;justify-items:center;border:1px solid #dace9b2d;pointer-events:none}
.backplate span{font:650 9px monospace;letter-spacing:.12em;color:#d9ce9b70;transform:rotate(-90deg);position:absolute;left:10px;top:48%}
.backplate::after{content:"";position:absolute;inset:8px;border:1px solid #dace9b29}
.deck{position:absolute;inset:0;display:grid;place-items:center}
::slotted(*){width:min(var(--pf-card,38%),340px);aspect-ratio:3/4;max-height:87%;position:absolute;display:block;box-sizing:border-box;overflow:hidden;margin:0;border:1px solid #d7c391;border-radius:7px;box-shadow:0 20px 38px #0009;transform:translate3d(var(--pf-x,0px),var(--pf-y,0px),0) rotate(var(--pf-a,0deg)) scale(var(--pf-s,1));opacity:var(--pf-o,0);z-index:var(--pf-z,1);transition:transform .37s cubic-bezier(.19,1.12,.3,1),opacity .23s;transform-origin:50% 72%}
::slotted([data-fan-away]){pointer-events:none}.rail[data-held] ::slotted(*){transition:none}
.ribbon{position:absolute;z-index:31;left:50%;bottom:6%;width:105px;height:2px;transform:translateX(-50%);pointer-events:none;opacity:.6;background:repeating-linear-gradient(90deg,#e0c794 0 1px,transparent 1px 10px)}
.ring{position:absolute;z-index:32;pointer-events:none;left:var(--pf-glint-x,50%);top:var(--pf-glint-y,50%);width:84px;height:84px;opacity:0;border-radius:50%;border:1px solid #ffe7a5;transform:translate(-50%,-50%) scale(.3)}
.rail[data-kick] .ring{animation:pf-ring .32s ease-out}
@keyframes pf-ring{from{opacity:.75;transform:translate(-50%,-50%) scale(.4)}to{opacity:0;transform:translate(-50%,-50%) scale(1.1)}}
.nav{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;padding-top:10px;letter-spacing:.12em;font:650 11px monospace}
.nav output{text-align:center}.nav button{min-width:44px;min-height:37px;border:1px solid #d5c89477;color:#eadab0;background:#24352a;border-radius:2px;cursor:pointer;font:650 13px monospace}.nav button:disabled{cursor:default;opacity:.35}.nav button:focus-visible{outline:2px solid #f5e4ae;outline-offset:3px}
@media(max-width:600px){::slotted(*){width:57%}.backplate span{display:none}}
@media(prefers-reduced-motion:reduce){::slotted(*),.ring{animation:none!important;transition:none!important}}
`;
const Base=globalThis.HTMLElement??class {};
export class PrintFan extends Base {
 static observedAttributes=['index','label'];
 #scope;#rail;#slot;#out;#prev;#next;#cards=[];#capture=null;#w=0;#resize;#quiet;#motion;
 connectedCallback(){
  if(this.#scope)return;
  const root=this.shadowRoot??this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${style}</style><div class="rail" tabindex="0" role="region"><div class="backplate" aria-hidden="true"><span>FOLIO / CONTACT PRINTS</span></div><div class="deck"><slot></slot></div><div class="ribbon" aria-hidden="true"></div><div class="ring" aria-hidden="true"></div></div><nav class="nav" aria-label="Print navigation"><button type="button" aria-label="Previous print">←</button><output role="status" aria-live="polite"></output><button type="button" aria-label="Next print">→</button></nav>`;
  this.#rail=root.querySelector('.rail');this.#slot=root.querySelector('.deck slot');this.#out=root.querySelector('output');
  [this.#prev,this.#next]=root.querySelectorAll('button');this.#scope=new AbortController();const signal=this.#scope.signal;
  this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
  this.#slot.addEventListener('slotchange',()=>this.#collect(),{signal});
  this.#rail.addEventListener('keydown',e=>this.#key(e),{signal});
  this.#rail.addEventListener('pointerdown',e=>this.#start(e),{signal});
  this.#rail.addEventListener('pointermove',e=>this.#move(e),{signal});
  this.#rail.addEventListener('pointerup',e=>this.#release(e,true),{signal});
  this.#rail.addEventListener('pointercancel',e=>this.#release(e,false),{signal});
  this.#rail.addEventListener('lostpointercapture',e=>this.#release(e,false),{signal});
  this.#prev.addEventListener('click',()=>this.#select(this.index-1,true),{signal});
  this.#next.addEventListener('click',()=>this.#select(this.index+1,true),{signal});
  this.#resize=new ResizeObserver(([entry])=>{this.#w=entry.contentRect.width;this.#paint(this.#capture?.d??0,false);});
  this.#resize.observe(this.#rail);this.#collect();
 }
 disconnectedCallback(){
  this.#scope?.abort();this.#scope=null;this.#resize?.disconnect();this.#capture=null;clearTimeout(this.#quiet);
  for(const c of this.#cards)this.#restore(c);
 }
 attributeChangedCallback(){if(this.#rail)this.#paint();}
 get index(){return clampIndex(this.getAttribute('index'),this.#cards.length);}
 set index(value){this.setAttribute('index',String(clampIndex(value,this.#cards.length)));}
 get length(){return this.#cards.length;}
 #restore(c){for(const f of ['x','y','a','s','o','z'])c.style.removeProperty('--pf-'+f);c.removeAttribute('data-fan-away');}
 #collect(){
  const next=this.#slot.assignedElements({flatten:true}).filter(c=>!['SCRIPT','TEMPLATE','STYLE'].includes(c.tagName));
  for(const card of this.#cards)if(!next.includes(card))this.#restore(card);
  this.#cards=next;this.#paint();
 }
 #label(i){return this.#cards[i]?.getAttribute('data-title')||'Print '+(i+1);}
 #paint(d=0,report=true){
  const index=this.index,n=this.#cards.length,w=this.#w||this.#rail.getBoundingClientRect().width||600;
  this.#rail.setAttribute('aria-label',this.getAttribute('label')||'Print fan. Use the left and right arrow keys or drag a print.');
  const movement=this.#motion?.matches?0:clamp(d,-w*.55,w*.55);
  this.#cards.forEach((c,i)=>{
   const offset=i-index,l=Math.min(3,Math.abs(offset)),phase=Math.sign(offset);
   const x=phase*(w*.17*l)+movement*(offset===0?.96:.31),y=l*22+Math.abs(movement)*.028;
   const angle=phase*(6.5*l)+movement/w*(offset===0?23:7),scale=1-l*.12;
   const vals={x:x.toFixed(2)+'px',y:y.toFixed(2)+'px',a:angle.toFixed(2)+'deg',s:scale.toFixed(3),o:offset===0?1:l===1?.92:l===2?.62:0,z:29-l};
   for(const [k,v] of Object.entries(vals))c.style.setProperty('--pf-'+k,String(v));
   c.toggleAttribute('data-fan-away',l>2);
  });
  if(!report)return;
  this.#prev.disabled=!n||index===0;this.#next.disabled=!n||index===n-1;
  this.#out.value=n?String(index+1).padStart(2,'0')+' / '+String(n).padStart(2,'0')+' · '+this.#label(index):'No prints';
 }
 #select(i,user){
  const p=this.index,n=clampIndex(i,this.#cards.length);if(n!==p){this.index=n;if(user)this.dispatchEvent(new CustomEvent('printfanchange',{detail:{index:n,previous:p,title:this.#label(n)},bubbles:true,composed:true}));}
  this.#paint();return n!==p;
 }
 #key(e){
  if(e.target!==this.#rail||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'&&this.#capture){this.#release({pointerId:this.#capture.id},false);return;}
  const dir={ArrowLeft:this.index-1,ArrowRight:this.index+1,Home:0,End:this.length-1};
  if(Object.hasOwn(dir,e.key)){e.preventDefault();this.#select(dir[e.key],true);}
 }
 #start(e){
  if(!e.isPrimary||e.button!==0||this.#capture||!this.length)return;
  const card=e.composedPath().find(node=>this.#cards.includes(node));if(!card)return;
  this.#capture={id:e.pointerId,start:e.clientX,lastX:e.clientX,t:e.timeStamp,d:0,v:0,i:this.#cards.indexOf(card)};
  this.#rail.setPointerCapture(e.pointerId);this.#rail.setAttribute('data-held','');this.#rail.focus({preventScroll:true});
 }
 #move(e){
  const a=this.#capture;if(a?.id!==e.pointerId)return;
  const x=e.clientX,d=x-a.start,elapsed=Math.max(8,e.timeStamp-a.t);
  a.v=a.v*.54+clamp((x-a.lastX)/elapsed,-3,3)*.46;a.lastX=x;a.t=e.timeStamp;
  a.d=(this.index===0&&d>0||this.index===this.length-1&&d<0)?d*.32:d;
  this.#paint(a.d,false);
 }
 #release(e,commit){
  const a=this.#capture;if(a?.id!==e.pointerId)return;
  this.#capture=null;this.#rail.removeAttribute('data-held');
  if(this.#rail.hasPointerCapture(e.pointerId))this.#rail.releasePointerCapture(e.pointerId);
  let changed=false;
  if(commit){
    const width=this.#w||this.#rail.getBoundingClientRect().width;
    const choose=Math.abs(a.d)<7?a.i:this.index+releaseStep(a.d,a.v,width);
    changed=this.#select(choose,true);
    if(changed&&!this.#motion.matches){
      const r=this.#rail.getBoundingClientRect();this.style.setProperty('--pf-glint-x',clamp((e.clientX-r.left)*100/r.width,5,95)+'%');this.style.setProperty('--pf-glint-y',clamp((e.clientY-r.top)*100/r.height,5,95)+'%');
      this.#rail.removeAttribute('data-kick');void this.#rail.offsetWidth;this.#rail.setAttribute('data-kick','');clearTimeout(this.#quiet);this.#quiet=setTimeout(()=>this.#rail?.removeAttribute('data-kick'),330);
    }
  }else this.#paint();
 }
}
if(globalThis.customElements&&!customElements.get('fd-print-fan'))customElements.define('fd-print-fan',PrintFan);
