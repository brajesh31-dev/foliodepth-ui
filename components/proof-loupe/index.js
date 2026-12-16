const CENTER = Object.freeze({ x: .5, y: .5 });
const limit = n => Math.max(0, Math.min(1, n));
export function pointAt(clientX, clientY, rect) {
  if (![clientX, clientY, rect?.left, rect?.top, rect?.width, rect?.height].every(Number.isFinite)
      || rect.width <= 0 || rect.height <= 0) return { ...CENTER };
  return { x: limit((clientX - rect.left) / rect.width), y: limit((clientY - rect.top) / rect.height) };
}

const Base = globalThis.HTMLElement ?? class {};
export class ProofLoupe extends Base {
  #point = { ...CENTER };
  #preview = null;
  #pointer = null;
  #pinned = false;
  #zoom = 2;
  #stage; #lens; #copy; #slot; #pin; #select; #status; #img; #resize;
  #ready = false;
  constructor() {
    super();
    const root = this.attachShadow({ mode:'open' });
    root.innerHTML = `
      <style>
      :host{display:block;--loupe-ink:#301e17;--loupe-rule:#b08c5a;--loupe-paper:#f0e2c5;color:var(--loupe-ink);font:inherit}
      .proof{margin:0;background:var(--loupe-paper);padding:clamp(8px,2vw,19px);border:1px solid var(--loupe-rule);border-radius:6px}
      .stage{position:relative;overflow:hidden;background:#302923;touch-action:none;user-select:none;cursor:crosshair}
      .stage:focus-visible{outline:3px solid #95522a;outline-offset:3px}
      ::slotted(img){display:block;width:100%;height:auto;pointer-events:none}
      .lens{position:absolute;pointer-events:none;left:var(--x,50%);top:var(--y,50%);transform:translate(-50%,-50%);width:clamp(100px,36%,206px);aspect-ratio:1;border-radius:50%;border:3px solid #efd090;background:#251c18;overflow:hidden;box-shadow:0 0 0 1px #2f2017,0 8px 24px #120d0ca8}
      .lens[hidden]{display:none}
      .copy{position:absolute;display:block;max-width:none;transform:translate(-50%,-50%);left:50%;top:50%;margin-left:var(--offset-x);margin-top:var(--offset-y);width:var(--image-width);height:var(--image-height)}
      .lens::after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 0 1px #fff3c36b,inset 0 0 16px #33160d7a;border-radius:50%;background:linear-gradient(130deg,#fff1aa35,transparent 34%)}
      .toolbar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:12px 0 0}
      .actions{display:flex;flex-wrap:wrap;gap:7px;align-items:center}
      button,select{min-height:44px;font:inherit;color:inherit;background:#fff6e6;border:1px solid #856746;border-radius:4px;padding:0 10px}
      button:focus-visible,select:focus-visible{outline:2px solid #95522a;outline-offset:2px}
      button[aria-pressed=true]{background:#493225;color:#fff4d8}
      .help,.readout{font-size:.875rem;line-height:1.4;margin:8px 0 0}
      .readout{font-variant-numeric:tabular-nums}
      @media(forced-colors:active){.lens{border-color:Highlight}.stage:focus-visible,button:focus-visible,select:focus-visible{outline-color:Highlight}}
      </style>
      <figure class="proof">
        <div class="stage" part="surface" role="group" tabindex="0" aria-describedby="guide">
          <slot></slot><div class="lens" part="lens" aria-hidden="true" hidden><img class="copy" alt=""></div>
        </div>
        <div class="toolbar">
          <div class="actions">
            <button class="pin" type="button" aria-pressed="false">Pin detail</button>
            <button class="reset" type="button">Reset</button>
            <label>Zoom <select aria-label="Magnification"><option value="2">2×</option><option value="3">3×</option><option value="4">4×</option></select></label>
          </div>
          <output class="readout" aria-live="polite" aria-atomic="true"></output>
        </div>
        <p class="help" id="guide">Explore the image with a pointer, touch, or arrow keys. Enter pins the detail; Escape cancels or unpins. Start a page scroll outside the print on touch screens.</p>
      </figure>`;
    const q = selector => root.querySelector(selector);
    this.#stage=q('.stage'); this.#lens=q('.lens'); this.#copy=q('.copy');
    this.#slot=q('slot'); this.#pin=q('.pin'); this.#select=q('select'); this.#status=q('output');
    this.#slot.addEventListener('slotchange', () => this.#bindImage());
    this.#stage.addEventListener('pointerdown', e => {
      if (!this.#ready || this.#pointer !== null || !e.isPrimary || e.button !== 0) return;
      this.#pointer = e.pointerId;
      this.#stage.setPointerCapture(e.pointerId);
      this.#setPreview(e);
    });
    this.#stage.addEventListener('pointermove', e => {
      if (this.#pointer === e.pointerId || (this.#pointer === null && e.pointerType === 'mouse' && !this.#pinned)) this.#setPreview(e);
    });
    this.#stage.addEventListener('pointerleave', () => { if (this.#pointer === null) this.#clearPreview(); });
    this.#stage.addEventListener('pointerup', e => {
      if (this.#pointer !== e.pointerId) return;
      const point = pointAt(e.clientX,e.clientY,this.#stage.getBoundingClientRect());
      this.#pointer = null; this.#preview = null;
      this.#point = point; this.#pinned = true; this.#announce(true); this.#render();
    });
    for (const name of ['pointercancel','lostpointercapture']) this.#stage.addEventListener(name,e => {
      if (e.pointerId === this.#pointer) this.#cancel();
    });
    this.#stage.addEventListener('focus', () => this.#render());
    this.#stage.addEventListener('blur', () => { if (this.#pointer === null) this.#clearPreview(); });
    this.#stage.addEventListener('keydown', e => {
      if (!this.#ready) return;
      if (e.key === 'Escape') {
        if (this.#pointer !== null) this.#cancel();
        else if (this.#pinned) this.#toggle(false);
        else this.#clearPreview();
        e.preventDefault(); return;
      }
      if (this.#pointer !== null) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.#toggle(); return; }
      const step = e.shiftKey ? .12 : .025;
      const delta = {ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
      if (!delta) return;
      e.preventDefault(); this.#preview=null;
      this.#point={x:limit(this.#point.x+delta[0]),y:limit(this.#point.y+delta[1])};
      this.#announce(true); this.#render();
    });
    this.#pin.addEventListener('click', () => this.#toggle());
    q('.reset').addEventListener('click', () => {
      if (!this.#ready) return;
      this.#cancel(); this.#zoom=2; this.#point={...CENTER}; this.#pinned=false;
      this.#announce(true); this.#render();
    });
    this.#select.addEventListener('change', () => {
      this.#zoom=Number(this.#select.value); this.#announce(true); this.#render();
    });
    this.#resize = new ResizeObserver(() => { this.#refreshImage(); this.#render(); });
  }
  static get observedAttributes() { return ['label']; }
  attributeChangedCallback() {
    this.#stage?.setAttribute('aria-label',this.getAttribute('label')||'Proof image inspection');
  }
  connectedCallback() {
    this.attributeChangedCallback();
    this.#resize.observe(this.#stage);
    this.#bindImage();
    this.#announce(false);
  }
  disconnectedCallback() {
    this.#resize.disconnect();
    this.#img?.removeEventListener('load',this.#onImage);
    this.#img?.removeEventListener('error',this.#onImage);
    this.#cancel();
  }
  get value() { return { ...this.#point, zoom:this.#zoom, pinned:this.#pinned }; }
  #onImage = () => { this.#refreshImage(); this.#render(); };
  #bindImage() {
    this.#img?.removeEventListener('load',this.#onImage);
    this.#img?.removeEventListener('error',this.#onImage);
    this.#img=this.#slot.assignedElements().find(n=>n.localName==='img');
    this.#img?.addEventListener('load',this.#onImage);
    this.#img?.addEventListener('error',this.#onImage);
    this.#onImage();
  }
  #refreshImage() {
    const src=this.#img?.currentSrc;
    this.#ready=Boolean(src && this.#img.complete && this.#img.naturalWidth);
    if (!this.#ready) this.#copy.removeAttribute('src');
    else if (this.#copy.getAttribute('src')!==src) this.#copy.src=src;
  }
  #setPreview(e) {
    if (!this.#ready) return;
    this.#preview=pointAt(e.clientX,e.clientY,this.#stage.getBoundingClientRect()); this.#render();
  }
  #clearPreview() { this.#preview=null; this.#render(); }
  #cancel() {
    const id=this.#pointer;
    this.#pointer=null;
    if (id!==null && this.#stage.hasPointerCapture(id)) this.#stage.releasePointerCapture(id);
    this.#clearPreview();
  }
  #toggle(force=!this.#pinned) {
    if (!this.#ready || this.#pointer!==null) return;
    if (force && this.#preview) this.#point={...this.#preview};
    this.#preview=null; this.#pinned=force; this.#announce(true); this.#render();
  }
  #announce(emit) {
    const {x,y,zoom,pinned}=this.value;
    this.#status.value=`${zoom}× · ${Math.round(x*100)}% across · ${Math.round(y*100)}% down${pinned?' · pinned':''}`;
    if (emit) this.dispatchEvent(new CustomEvent('proofloupechange',{bubbles:true,composed:true,detail:this.value}));
  }
  #render() {
    const {x,y}=this.#preview??this.#point;
    const w=this.#stage.clientWidth*this.#zoom, h=this.#stage.clientHeight*this.#zoom;
    this.#lens.hidden=!this.#ready||!(this.#preview||this.#pinned||this.shadowRoot.activeElement===this.#stage);
    this.#pin.disabled=this.#select.disabled=this.shadowRoot.querySelector('.reset').disabled=!this.#ready;
    this.#pin.setAttribute('aria-pressed',String(this.#pinned));
    this.#select.value=String(this.#zoom);
    this.#lens.style.setProperty('--x',`${x*100}%`);
    this.#lens.style.setProperty('--y',`${y*100}%`);
    this.#lens.style.setProperty('--image-width',`${w}px`);
    this.#lens.style.setProperty('--image-height',`${h}px`);
    this.#lens.style.setProperty('--offset-x',`${(.5-x)*w}px`);
    this.#lens.style.setProperty('--offset-y',`${(.5-y)*h}px`);
  }
}
if (globalThis.customElements && !customElements.get('fd-proof-loupe')) {
  customElements.define('fd-proof-loupe',ProofLoupe);
}
