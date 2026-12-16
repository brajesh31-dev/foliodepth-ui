const Base = globalThis.HTMLElement ?? class {};

export function movePrint(order, from, to) {
  if (![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<order.length) || from===to) return [...order];
  const result=[...order];
  result.splice(to,0,result.splice(from,1)[0]);
  return result;
}

export class ContactSheetSorter extends Base {
  #items=[]; #drag; #grid; #status;
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`<style>
      :host{display:block;--sheet-paper:#f1e4cb;--sheet-ink:#34251b;--sheet-accent:#96451e;color:var(--sheet-ink)}
      .board{background:var(--sheet-paper);padding:clamp(10px,2vw,22px);border:1px solid #a3835b;border-radius:4px}
      ol{list-style:none;padding:0;margin:16px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr));gap:14px}
      li{position:relative;min-width:0;padding:8px;background:#fff9ed;border:1px solid #af9674;box-shadow:1px 3px 6px #442f2329;border-radius:3px}
      li[data-source]{opacity:.61}
      li[data-target]{outline:3px solid var(--sheet-accent);outline-offset:2px}
      li[data-target]::before{content:'';position:absolute;inset:-4px auto -4px -5px;width:5px;background:var(--sheet-accent);border-radius:3px}
      .grip{display:block;width:100%;padding:0;border:0;background:none;cursor:grab;touch-action:none;color:inherit}
      .grip:active{cursor:grabbing}.grip img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;pointer-events:none;user-select:none;background:#dbc9a9}
      .caption{padding:7px 0;display:flex;gap:7px;align-items:baseline;overflow-wrap:anywhere}
      .number{font:600 .72rem ui-monospace,monospace;color:#68462c;white-space:nowrap}
      .controls{display:flex;gap:4px}.controls button{flex:1;min-height:44px;min-width:44px;background:#f5e9d3;color:inherit;border:1px solid #a3835b;border-radius:3px;font:inherit}
      .controls button[aria-disabled=true]{opacity:.48}
      button:focus-visible{outline:3px solid var(--sheet-accent);outline-offset:2px}
      .help,output{font-size:.86em;margin:0}.help{line-height:1.45}output{display:block;min-height:1.4em}
      .float{position:fixed;z-index:100;pointer-events:none;transform:translate(-50%,-50%) rotate(-5deg);width:min(28vw,152px);aspect-ratio:4/3;object-fit:cover;border:6px solid #fff9ed;box-shadow:0 9px 15px #291a1490}
      @media(prefers-reduced-motion:reduce){.float{transform:translate(-50%,-50%)}}
      @media(forced-colors:active){li[data-target],button:focus-visible{outline-color:Highlight}}
      </style><section class="board" part="board" aria-label="Contact sheet sorter">
      <p class="help" id="help">Drag a print to its new position. You can also use Left/Right on a print, or the Earlier and Later buttons. Escape cancels a drag.</p>
      <ol></ol><output aria-live="polite" aria-atomic="true"></output></section>`;
    this.#grid=root.querySelector('ol');this.#status=root.querySelector('output');
    root.addEventListener('keydown',e=>{if(e.key==='Escape'&&this.#drag){e.preventDefault();this.#finish(false);}});
  }
  disconnectedCallback(){this.#finish(false);}
  get items(){return this.#items.map(item=>({...item}));}
  set items(value){
    const ids=new Set();
    const items=Array.from(value??[],item=>{
      if(typeof item?.id!=='string'||!item.id.trim()||ids.has(item.id)) throw new TypeError('Each print needs a unique nonempty string id');
      ids.add(item.id);
      return {id:item.id,src:String(item.src??''),label:String(item.label??item.id),alt:String(item.alt??'')};
    });
    this.#finish(false);
    this.#items=items;this.#render();
    this.#status.textContent=items.length?`${items.length} prints ready.`:'No prints loaded.';
  }
  #render(){
    this.#grid.replaceChildren(...this.#items.map((item,i)=>{
      const li=document.createElement('li'), grip=document.createElement('button'), img=document.createElement('img');
      grip.type='button';grip.className='grip';grip.setAttribute('aria-label',`Reorder ${item.label}, position ${i+1} of ${this.#items.length}`);grip.setAttribute('aria-describedby','help');
      img.alt=item.alt;img.draggable=false;if(item.src)img.src=item.src;grip.append(img);
      const caption=document.createElement('div'), number=document.createElement('span');
      caption.className='caption';number.className='number';number.textContent=String(i+1).padStart(2,'0');caption.append(number,item.label);
      const controls=document.createElement('div');controls.className='controls';
      for(const [offset,label] of [[-1,'Earlier'],[1,'Later']]){
        const button=document.createElement('button');button.type='button';button.textContent=label;
        button.setAttribute('aria-label',`Move ${item.label} ${label.toLowerCase()}`);
        if(i+offset<0||i+offset>=this.#items.length)button.setAttribute('aria-disabled','true');
        button.addEventListener('click',()=>this.#commit(i,i+offset,'buttons',offset<0?1:2));controls.append(button);
      }
      grip.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||this.#drag)return;
        e.preventDefault();
        const to={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:this.#items.length-1}[e.key];
        this.#commit(i,to,'keyboard',0);
      });
      grip.addEventListener('pointerdown',e=>{
        if(this.#drag||this.#items.length<2||!e.isPrimary||e.button!==0)return;
        grip.setPointerCapture(e.pointerId);
        grip.focus({preventScroll:true});
        this.#drag={id:e.pointerId,from:i,to:i,x:e.clientX,y:e.clientY,li,grip,img,ghost:null};
      });
      grip.addEventListener('pointermove',e=>{
        const d=this.#drag;if(!d||e.pointerId!==d.id)return;
        if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;
        if(!d.ghost){d.ghost=img.cloneNode();d.ghost.className='float';d.ghost.setAttribute('aria-hidden','true');this.shadowRoot.append(d.ghost);li.dataset.source='';}
        d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
        const inside=this.#grid.getBoundingClientRect();
        d.to=i;
        if(e.clientX>=inside.left&&e.clientX<=inside.right&&e.clientY>=inside.top&&e.clientY<=inside.bottom){
          let closest=Infinity;
          for(const [index,node] of Array.from(this.#grid.children).entries()){
            const r=node.getBoundingClientRect();
            const distance=Math.hypot(e.clientX-(r.left+r.right)/2,e.clientY-(r.top+r.bottom)/2);
            if(distance<closest){closest=distance;d.to=index;}
          }
        }
        for(const [index,node] of Array.from(this.#grid.children).entries())node.toggleAttribute('data-target',index===d.to&&index!==i);
      });
      for(const type of ['pointerup','pointercancel','lostpointercapture'])grip.addEventListener(type,e=>{
        if(this.#drag?.id===e.pointerId)this.#finish(type==='pointerup');
      });
      li.append(grip,caption,controls);return li;
    }));
  }
  #finish(commit){
    const d=this.#drag;if(!d)return;this.#drag=undefined;
    d.ghost?.remove();delete d.li.dataset.source;
    for(const node of this.#grid.children)node.removeAttribute('data-target');
    if(d.grip.hasPointerCapture(d.id))d.grip.releasePointerCapture(d.id);
    if(commit&&d.ghost)this.#commit(d.from,d.to,'pointer',0);
  }
  #commit(from,to,source,control){
    if(this.#drag||to<0||to>=this.#items.length||from===to)return;
    const item=this.#items[from];
    this.#items=movePrint(this.#items,from,to);
    this.#render();
    this.#grid.children[to].querySelectorAll('button')[control].focus({preventScroll:true});
    this.#status.textContent=`${item.label} moved to position ${to+1} of ${this.#items.length}.`;
    this.dispatchEvent(new CustomEvent('sheetorderchange',{bubbles:true,composed:true,detail:{id:item.id,from,to,source,order:this.#items.map(print=>print.id)}}));
  }
}
if(globalThis.customElements&&!customElements.get('fd-contact-sheet-sorter')) customElements.define('fd-contact-sheet-sorter',ContactSheetSorter);
