const clamp = n => Math.round(Math.min(1, Math.max(0, n)) * 10000) / 10000;
const within = n => Number.isFinite(n) ? clamp(n) : .5;
const clean = value => typeof value === 'string' ? value.trim().slice(0,120) : '';
const format = n => `${Math.round(n*100)}%`;

export function normalizeMarkupNotes(value) {
  if (!Array.isArray(value)) return [];
  const result=[], used=new Set();
  for (const item of value) {
    const id=typeof item?.id==='string'?item.id.trim():'';
    if (!id || used.has(id)) continue;
    used.add(id);
    result.push({id,x:within(item.x),y:within(item.y),label:clean(item.label)||`Note ${result.length+1}`});
  }
  return result;
}

export function projectMarkupPoint(x,y,rect) {
  return {
    x:Number.isFinite(x)&&Number.isFinite(rect?.left)&&rect.width>0&&Number.isFinite(rect.width)
      ? within((x-rect.left)/rect.width) : .5,
    y:Number.isFinite(y)&&Number.isFinite(rect?.top)&&rect.height>0&&Number.isFinite(rect.height)
      ? within((y-rect.top)/rect.height) : .5
  };
}

const Base = globalThis.HTMLElement ?? class {};
export class FolioMarkupPins extends Base {
  #notes=[]; #selected=null; #next=1; #drag; #pinArea; #list; #field; #editField; #stage; #status; #rename; #remove;
  #pins=new Map(); #rows=new Map(); #pulse;
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`
    <style>
      :host{display:block;--markup-paper:#fcf7eb;--markup-ink:#2d251f;--markup-accent:#88321d;--markup-rule:#c4aa90;color:var(--markup-ink)}
      .work{display:grid;grid-template-columns:minmax(0,1.13fr) minmax(15rem,.87fr);gap:clamp(13px,2vw,30px);align-items:start}
      .stage{position:relative;isolation:isolate;background:#e6d3af;border:1px solid var(--markup-rule);min-height:8rem}
      ::slotted(img){display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none}
      .surface,.marks{position:absolute;inset:0}.surface{border:0;padding:0;width:100%;background:transparent;cursor:crosshair;touch-action:pan-y}
      .marks{pointer-events:none}.mark{--x:50%;--y:50%;position:absolute;z-index:1;left:var(--x);top:var(--y);translate:-50% -50%;padding:0;min-width:44px;min-height:44px;display:grid;place-items:center;pointer-events:auto;touch-action:none;background:transparent;border:0;cursor:grab}
      .mark span{width:29px;height:29px;display:grid;place-items:center;border-radius:100%;border:1px solid #f6e9d2;background:#653421;color:#fff7e6;font:700 11px ui-monospace,monospace;box-shadow:0 1px 3px #48250b95}
      .mark[aria-pressed=true]{z-index:2}.mark[aria-pressed=true] span{outline:1px solid #4d241b;outline-offset:4px;background:#fff6dd;color:#713920;border-color:#7c3a22}
      .mark[data-preview]{z-index:3;cursor:grabbing}.mark[data-preview] span{background:var(--markup-accent);color:white}
      .work button:focus-visible,.work input:focus-visible{outline:2px solid var(--markup-accent);outline-offset:3px}
      .surface:focus-visible{outline-offset:-4px!important}
      .pane{padding:clamp(13px,2.6vw,23px);background:var(--markup-paper);border:1px solid var(--markup-rule);min-width:0}
      .caption{margin:0 0 7px;color:var(--markup-accent);font:700 .69rem/1.25 ui-monospace,monospace;letter-spacing:.12em}
      .pane h2{margin:0 0 12px;font:italic 1.9rem/.98 Georgia,serif;letter-spacing:-.055em}
      .form{display:grid;gap:8px}.form+.form{margin-top:12px;padding-top:12px;border-top:1px solid var(--markup-rule)}.form label{font-weight:700;font-size:.79rem}
      .form input,.form button,.row{min-height:44px;font:inherit;color:inherit}
      .form input{width:100%;min-width:0;border:1px solid var(--markup-rule);padding:6px 9px;background:#fffaf0}
      .actions{display:flex;flex-wrap:wrap;gap:5px}.actions button,.row{border:1px solid var(--markup-rule);background:#fbf2df;padding:6px 9px;cursor:pointer}
      .actions button:disabled{opacity:.55;cursor:default}#create-note{background:#f4e2c8;border-color:#ad7955;color:#702e1a}
      ol{display:grid;gap:4px;list-style:none;margin:14px 0 0;padding:0}.row{width:100%;text-align:left;display:grid;grid-template-columns:auto minmax(0,1fr);gap:5px 7px;align-items:center;overflow-wrap:anywhere}
      .row[aria-pressed=true]{border-color:var(--markup-accent);background:#f7e6d6}.row b{color:var(--markup-accent);font:.75rem ui-monospace,monospace}
      .help{font-size:.82rem;line-height:1.5;margin:10px 0 0}output{display:block;min-height:1.2em;font-size:.8rem;margin-top:8px}
      @media(max-width:675px){.work{grid-template-columns:minmax(0,1fr);gap:15px}}
      @media(forced-colors:active){.mark span{border:1px solid ButtonText}.mark[aria-pressed=true] span,.work button:focus-visible,.work input:focus-visible{outline-color:Highlight}}
    </style>
    <div class="work">
      <div class="stage" part="proof">
        <slot></slot>
        <button class="surface" type="button" aria-label="Add note to proof; keyboard adds at center" aria-describedby="markup-help"></button>
        <div class="marks"></div>
      </div>
      <section class="pane" part="notes">
        <p class="caption">PROOF MARKS</p><h2>Notes on this print</h2>
        <form class="form">
          <label for="markup-label">Note label</label>
          <input id="markup-label" name="label" type="text" maxlength="120" placeholder="e.g. Reduce ink near the stem" autocomplete="off">
          <div class="actions"><button id="create-note" type="submit">Add at center</button></div>
        </form>
        <div class="form">
          <label for="markup-edit">Selected note label</label>
          <input id="markup-edit" type="text" maxlength="120" autocomplete="off" disabled>
          <div class="actions"><button type="button" class="rename" disabled>Rename</button><button type="button" class="remove" disabled>Remove</button></div>
        </div>
        <ol aria-label="Proof notes"></ol>
        <p id="markup-help" class="help">Tap the proof or use Add at center. Select a note to focus its pin. Drag a pin to move it, or use arrows. Shift moves farther; Escape cancels a drag.</p>
        <output aria-live="polite" aria-atomic="true"></output>
      </section>
    </div>`;
    this.#stage=root.querySelector('.stage');this.#pinArea=root.querySelector('.marks');
    this.#list=root.querySelector('ol');this.#field=root.querySelector('#markup-label');this.#editField=root.querySelector('#markup-edit');
    this.#rename=root.querySelector('.rename');this.#remove=root.querySelector('.remove');this.#status=root.querySelector('output');
    const surface=root.querySelector('.surface');
    surface.addEventListener('click',e=>{
      if(this.#drag)return;
      const point=e.detail>0?projectMarkupPoint(e.clientX,e.clientY,this.#stage.getBoundingClientRect()):{x:.5,y:.5};
      this.#add(point,e.detail>0?'pointer':'keyboard');
    });
    root.querySelector('form').addEventListener('submit',e=>{e.preventDefault();this.#add({x:.5,y:.5},'form');});
    this.#rename.addEventListener('click',()=>{
      const note=this.#get(this.#selected),label=clean(this.#editField.value);
      if(!note||!label||label===note.label)return;
      note.label=label;this.#editField.value=label;this.#paint();this.#notify('rename',note.id,'form');
    });
    this.#remove.addEventListener('click',()=>{
      const id=this.#selected,index=this.#notes.findIndex(n=>n.id===id);
      if(index<0)return;
      this.#finish(false);
      this.#notes.splice(index,1);
      this.#selected=this.#notes[Math.min(index,this.#notes.length-1)]?.id??null;
      this.#editField.value=this.#get(this.#selected)?.label??'';
      this.#paint();
      (this.#pins.get(this.#selected)??this.#field).focus({preventScroll:true});
      this.#notify('remove',id,'form');
    });
    this.#paint();
  }
  disconnectedCallback(){this.#finish(false);this.#pulse?.cancel();}
  get notes(){return this.#notes.map(n=>({...n}));}
  set notes(value){
    this.#finish(false);this.#notes=normalizeMarkupNotes(value);
    if(!this.#get(this.#selected))this.#selected=null;
    this.#editField.value=this.#get(this.#selected)?.label??'';
    this.#paint();
  }
  get selectedId(){return this.#selected;}
  #get(id){return this.#notes.find(n=>n.id===id);}
  #select(id,focus=false){
    if(!this.#get(id))return;
    if(this.#selected!==id){this.#selected=id;this.#editField.value=this.#get(id).label;this.#paint();}
    if(focus)this.#pins.get(id)?.focus({preventScroll:true});
  }
  #add(point,source){
    let id;do{id=`note-${this.#next++}`;}while(this.#get(id));
    const label=clean(this.#field.value)||`Note ${id.slice(5)}`;
    this.#field.value='';
    this.#notes.push({id,...point,label});this.#select(id,true);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      this.#pulse?.cancel();
      this.#pulse=this.#pins.get(id).firstElementChild.animate([{scale:.83},{scale:1}],{duration:140,easing:'ease-out'});
    }
    this.#notify('add',id,source);
  }
  #notify(action,id,source){
    const note=this.#get(id);
    this.#status.textContent=note?`${note.label}. ${action==='rename'?'Renamed':action==='add'?'Added':'Moved'} at ${format(note.x)}, ${format(note.y)}.`:'Note removed.';
    this.dispatchEvent(new CustomEvent('foliomarkupchange',{bubbles:true,composed:true,detail:{action,id,source,notes:this.notes}}));
  }
  #createPin(id){
    const b=document.createElement('button');b.className='mark';b.type='button';
    const number=document.createElement('span');number.setAttribute('aria-hidden','true');b.append(number);
    b.addEventListener('focus',()=>this.#select(id));
    b.addEventListener('click',()=>this.#select(id));
    b.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||this.#drag)return;
      const n=this.#get(id), r=this.#stage.getBoundingClientRect();
      if(!n||!r.width||!r.height)return;
      this.#select(id,true);
      b.setPointerCapture(e.pointerId);
      this.#drag={id,pointer:e.pointerId,grip:b,mouseX:e.clientX,mouseY:e.clientY,width:r.width,height:r.height,x:n.x,y:n.y};
    });
    b.addEventListener('pointermove',e=>{
      const d=this.#drag;if(!d||d.pointer!==e.pointerId||d.id!==id)return;
      const dx=e.clientX-d.mouseX,dy=e.clientY-d.mouseY;
      if(!d.preview&&Math.hypot(dx,dy)<4)return;
      d.preview={x:within(d.x+dx/d.width),y:within(d.y+dy/d.height)};
      b.style.setProperty('--x',`${d.preview.x*100}%`);b.style.setProperty('--y',`${d.preview.y*100}%`);
      b.setAttribute('data-preview','');
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{
      if(this.#drag?.pointer===e.pointerId&&this.#drag.id===id)this.#finish(type==='pointerup');
    });
    b.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&this.#drag){e.preventDefault();this.#finish(false);return;}
      const offsets={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!offsets||this.#drag)return;
      e.preventDefault();
      const note=this.#get(id),step=e.shiftKey?.05:.01;
      this.#move(id,{x:within(note.x+step*offsets[0]),y:within(note.y+step*offsets[1])},'keyboard');
    });
    return b;
  }
  #finish(commit){
    const d=this.#drag;if(!d)return;
    this.#drag=undefined;d.grip.removeAttribute('data-preview');
    if(d.grip.hasPointerCapture(d.pointer))d.grip.releasePointerCapture(d.pointer);
    if(commit&&d.preview)this.#move(d.id,d.preview,'pointer');
    else this.#paint();
  }
  #move(id,point,source){
    const note=this.#get(id);if(!note)return;
    if(note.x===point.x&&note.y===point.y){this.#paint();return;}
    Object.assign(note,point);this.#paint();this.#notify('move',id,source);
  }
  #paint(){
    const ids=new Set(this.#notes.map(n=>n.id));
    for(const [id,pin] of this.#pins)if(!ids.has(id)){pin.remove();this.#pins.delete(id);this.#rows.get(id).remove();this.#rows.delete(id);}
    let i=0;
    for(const note of this.#notes){
      const {id,x,y,label}=note; const number=String(++i).padStart(2,'0'),selected=id===this.#selected;
      if(!this.#pins.has(id)){
        const pin=this.#createPin(id),li=document.createElement('li'),row=document.createElement('button'),no=document.createElement('b'),title=document.createElement('span');
        row.type='button';row.className='row';row.append(no,title);li.append(row);
        row.addEventListener('click',()=>this.#select(id,true));
        this.#pins.set(id,pin);this.#rows.set(id,li);
        this.#pinArea.append(pin);this.#list.append(li);
      }
      const pin=this.#pins.get(id),row=this.#rows.get(id).firstElementChild;
      if(this.#pinArea.children[i-1]!==pin)this.#pinArea.insertBefore(pin,this.#pinArea.children[i-1]??null);
      if(this.#list.children[i-1]!==row.parentElement)this.#list.insertBefore(row.parentElement,this.#list.children[i-1]??null);
      if(this.#drag?.id!==id){
        pin.style.setProperty('--x',`${x*100}%`);pin.style.setProperty('--y',`${y*100}%`);
      }
      pin.firstElementChild.textContent=number;
      pin.setAttribute('aria-label',`Pin ${number}: ${label}, ${format(x)} across, ${format(y)} down`);
      pin.setAttribute('aria-pressed',String(selected));row.setAttribute('aria-pressed',String(selected));
      row.firstElementChild.textContent=number;row.lastElementChild.textContent=label;
    }
    this.#remove.disabled=this.#rename.disabled=this.#editField.disabled=!this.#selected;
  }
}
if(globalThis.customElements&&!customElements.get('fd-folio-markup-pins'))customElements.define('fd-folio-markup-pins',FolioMarkupPins);
