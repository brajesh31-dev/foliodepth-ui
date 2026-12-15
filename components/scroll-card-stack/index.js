/* Scroll Card Stack · FolioDepth UI · Copyright (c) 2026 Brajesh Kumar · MIT */
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const smooth=t=>{const n=clamp(t,0,1);return n*n*(3-2*n);};
const numeric=(v,floor,ceil,base)=>v==null||v===''||!Number.isFinite(Number(v))?base:clamp(Number(v),floor,ceil);

export function getStackPose(index,progress,options={}){
 const travel=numeric(options.travel,0,1700,700),tilt=numeric(options.tilt,0,24,5);
 const depth=numeric(options.depth,0,.19,.04), lift=numeric(options.lift,0,110,16);
 const i=Math.max(0,Number.isFinite(index)?index:0),p=Math.max(0,Number.isFinite(progress)?progress:0);
 const local=p-i,enter=smooth(local/.96),fade=smooth(local/.27),age=clamp(p-i-.92,0,6),sign=i%2?-1:1;
 return {enter,opacity:fade,y:(1-enter)*travel-age*lift,x:sign*Math.min(13,age*3),angle:sign*tilt*(1-enter*2)*(.68+.32*Math.min(1,age+.4)),scale:1-Math.min(.36,age*depth)};
}

const sheets=`
:host{display:block;color:var(--sstack-text,#f1ebd7);background:var(--sstack-bg,#111913);--sstack-stage:100svh;}
*{box-sizing:border-box}
.track{position:relative;overflow-anchor:none}
.stage{position:sticky;inset-block-start:var(--sstack-top,0px);height:var(--sstack-stage);min-height:410px;display:grid;place-items:center;overflow:clip;isolation:isolate}
.title{position:absolute;text-align:center;inline-size:100%;z-index:0;inset-inline:0;font:italic 400 clamp(48px,9.5vw,157px)/.88 Georgia,serif;letter-spacing:-.07em;pointer-events:none;transform:translate3d(0,var(--sstack-heading-y,0px),0);opacity:var(--sstack-heading-opacity,1);text-wrap:balance;padding-inline:.08em}
.cards{position:relative;width:min(var(--sstack-width,390px),82cqw);aspect-ratio:var(--sstack-card-ratio,3/4);max-height:calc(100svh - 110px);z-index:1}
.stage{container-type:inline-size}
.cards slot::slotted(*){position:absolute;inset:0;overflow:hidden;border-radius:var(--sstack-radius,20px);width:100%;height:100%;margin:0;transform-origin:50% 58%;box-shadow:0 20px 70px #0007,0 0 0 1px #ecf3df30;transform:translate3d(var(--sstack-x,0px),var(--sstack-y,68vh),0) rotate(var(--sstack-angle,0deg)) scale(var(--sstack-scale,1));opacity:var(--sstack-opacity,0);z-index:var(--sstack-z,1);pointer-events:none}
.cards slot::slotted([data-sstack-front]){pointer-events:auto}
:host(:not([data-active])) .stage,.static .stage{position:relative;height:auto;min-height:0;padding:36px 16px;overflow:visible;gap:24px}
:host(:not([data-active])) .title,.static .title{position:static;opacity:1;transform:none;font-size:clamp(38px,7vw,86px)}
:host(:not([data-active])) .cards,.static .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:20px;aspect-ratio:auto;width:min(1090px,100%);max-height:none}
:host(:not([data-active])) .cards slot::slotted(*),.static .cards slot::slotted(*){position:relative;inset:auto;aspect-ratio:var(--sstack-card-ratio,3/4);height:auto;transform:none;opacity:1;pointer-events:auto}
:host(:not([controls])) .controls,.static .controls,:host(:not([data-active])) .controls{display:none}
.controls{position:absolute;inset:auto 0 max(18px,env(safe-area-inset-bottom));z-index:2;display:flex;justify-content:center;gap:8px;align-items:center;pointer-events:none}
.controls button{pointer-events:auto;display:grid;place-content:center;min-width:38px;min-height:36px;padding:0 8px;border:1px solid #d7ead455;border-radius:100px;background:var(--sstack-bg,#111913);color:var(--sstack-text,#f1ebd7);font:650 10px monospace;cursor:pointer}
.controls button[aria-current=true]{background:var(--sstack-text,#f1ebd7);color:var(--sstack-bg,#111913)}
.controls button:focus-visible{outline:2px solid #fff;outline-offset:3px}
@media(max-width:550px){.stage{min-height:345px}.title{font-size:clamp(43px,14.4vw,81px)}.cards{width:min(var(--sstack-width,390px),75cqw);max-height:calc(100svh - 140px)}.controls{inset-block-end:max(18px,env(safe-area-inset-bottom));gap:6px}}
@media(max-height:430px){.stage{min-height:0}.cards{width:39cqw;max-height:calc(100svh - 45px)}.controls{justify-content:end;padding-right:10px;inset-block-end:8px}}
@media(prefers-reduced-motion:reduce){*,.cards slot::slotted(*){scroll-behavior:auto!important;animation:none!important;transition:none!important}}
`;
const Base=globalThis.HTMLElement??class {};
export class ScrollCardStack extends Base {
 static observedAttributes=['step','tilt','depth','lift','travel','controls','static'];
 #track;#stage;#slot;#buttons;#parts=[];#frame=0;#scope;#observe;#size;#near=true;#section=0;#step=700;#distance=0;#index=-1;#reduce;
 connectedCallback(){
  if(this.#scope)return;
  const root=this.shadowRoot??this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${sheets}</style><section class="track"><div class="stage"><div class="title"><slot name="heading"></slot></div><div class="cards"><slot></slot></div><nav class="controls" aria-label="Card navigation"></nav></div></section>`;
  this.#track=root.querySelector('.track');this.#stage=root.querySelector('.stage');this.#slot=root.querySelector('.cards slot');this.#buttons=root.querySelector('.controls');
  this.#reduce=matchMedia('(prefers-reduced-motion: reduce)');
  this.#scope=new AbortController();const opt={signal:this.#scope.signal};
  this.#slot.addEventListener('slotchange',()=>this.#collect(),opt);
  window.addEventListener('scroll',()=>{if(this.#near)this.#queue();},{...opt,passive:true});
  this.#reduce.addEventListener('change',()=>this.#configure(),opt);
  window.addEventListener('resize',()=>this.#configure(),{...opt,passive:true});
  this.addEventListener('focusin',e=>{const card=this.#parts.findIndex(n=>n.contains(e.target));if(card>=0&&this.#isActive()&&this.#index!==card)this.showCard(card,{behavior:'instant'});},opt);
  if('IntersectionObserver' in globalThis){this.#observe=new IntersectionObserver(entries=>{this.#near=entries[0]?.isIntersecting??true;if(this.#near)this.#queue();},{rootMargin:'45% 0px'});this.#observe.observe(this);}
  if('ResizeObserver' in globalThis){this.#size=new ResizeObserver(()=>this.#configure());this.#size.observe(this.#stage);}
  this.#collect();
 }
 disconnectedCallback(){
  this.#scope?.abort();this.#scope=null;this.#observe?.disconnect();this.#size?.disconnect();
  if(this.#frame)cancelAnimationFrame(this.#frame);this.#frame=0;this.removeAttribute('data-active');
  for(const card of this.#parts){card.removeAttribute('data-sstack-front');this.#clear(card);}
 }
 attributeChangedCallback(){if(this.#scope)this.#configure();}
 get activeIndex(){return this.#index<0?0:this.#index;}
 get cardCount(){return this.#parts.length;}
 showCard(index,{behavior}={}){
  if(!this.#parts.length)return;
  const id=clamp(Math.trunc(Number(index)||0),0,this.#parts.length-1);
  if(!this.#isActive()){this.#parts[id].scrollIntoView({block:'nearest',behavior:behavior==='smooth'&&!this.#reduce.matches?'smooth':'instant'});return;}
  const top=this.getBoundingClientRect().top+window.scrollY-this.#section;
  window.scrollTo({top:top+(id+.96)*this.#step,behavior:behavior==='smooth'?'smooth':'instant'});
 }
 #isActive(){return this.#parts.length>0&&!this.hasAttribute('static')&&!this.#reduce?.matches;}
 #clear(card){for(const key of ['z','x','y','angle','scale','opacity'])card.style.removeProperty('--sstack-'+key);}
 #collect(){
  const next=this.#slot.assignedElements({flatten:true}).filter(e=>!['SCRIPT','STYLE','TEMPLATE'].includes(e.tagName));
  for(const old of this.#parts.filter(e=>!next.includes(e))){this.#clear(old);old.removeAttribute('data-sstack-front');}
  this.#parts=next;this.#index=-1;
  this.#buttons.replaceChildren(...next.map((e,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=String(i+1).padStart(2,'0');b.setAttribute('aria-label','Show card '+(i+1));b.addEventListener('click',()=>this.showCard(i,{behavior:'smooth'}));return b;
  }));
  this.#configure();
 }
 #configure(){
  const active=this.#isActive(); this.toggleAttribute('data-active',active);
  this.#track.classList.toggle('static',!active);
  if(!active){this.#track.style.minHeight='';for(const c of this.#parts){this.#clear(c);c.removeAttribute('data-sstack-front');}return;}
  const h=this.#stage.getBoundingClientRect().height;
  this.#section=Number.parseFloat(getComputedStyle(this.#stage).top)||0;
  this.#step=numeric(this.getAttribute('step'),220,1800,clamp(h*.84,445,850));
  this.#distance=this.#step*(this.#parts.length+.19);
  const height=Math.round(h+this.#distance)+'px';if(this.#track.style.minHeight!==height)this.#track.style.minHeight=height;
  this.#queue();
 }
 #queue(){if(!this.#frame)this.#frame=requestAnimationFrame(()=>this.#paint());}
 #paint(){
  this.#frame=0;if(!this.#isActive())return;
  const rect=this.getBoundingClientRect(), h=this.#stage.getBoundingClientRect().height;
  const px=clamp(this.#section-rect.top,0,this.#distance), p=px/this.#step;
  const travel=numeric(this.getAttribute('travel'),0,1700,h*.81);
  const options={travel,tilt:this.getAttribute('tilt'),depth:this.getAttribute('depth'),lift:this.getAttribute('lift')};
  const heading=smooth((this.#section-rect.top+h*.37)/(h*.4));
  this.style.setProperty('--sstack-heading-y',((1-heading)*24).toFixed(1)+'px');
  this.style.setProperty('--sstack-heading-opacity',heading.toFixed(3));
  let front=0;
  for(const [i,c] of this.#parts.entries()){
   const z=getStackPose(i,p,options);if(z.enter>.53)front=i;
   const values={z:i+1,x:z.x.toFixed(2)+'px',y:z.y.toFixed(2)+'px',angle:z.angle.toFixed(3)+'deg',scale:z.scale.toFixed(4),opacity:z.opacity.toFixed(4)};
   for(const [key,value] of Object.entries(values))if(c.style.getPropertyValue('--sstack-'+key)!==String(value))c.style.setProperty('--sstack-'+key,String(value));
  }
  if(front===this.#index)return;
  this.#parts.forEach((c,i)=>c.toggleAttribute('data-sstack-front',i===front));
  [...this.#buttons.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===front)));
  const previous=this.#index;this.#index=front;
  if(previous!==-1)this.dispatchEvent(new CustomEvent('stackchange',{detail:{index:front,previous,total:this.#parts.length},bubbles:true,composed:true}));
 }
}
if(globalThis.customElements&&!customElements.get('fd-scroll-card-stack'))customElements.define('fd-scroll-card-stack',ScrollCardStack);
