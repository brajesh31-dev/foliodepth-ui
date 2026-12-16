export interface ProofPoint { x: number; y: number }
export interface ProofLoupeValue extends ProofPoint { zoom: 2 | 3 | 4; pinned: boolean }
export function pointAt(clientX: number, clientY: number, rect: Pick<DOMRectReadOnly, 'left' | 'top' | 'width' | 'height'>): ProofPoint;
export class ProofLoupe extends HTMLElement {
  get value(): ProofLoupeValue;
  addEventListener(type: 'proofloupechange', listener: (this: ProofLoupe, event: CustomEvent<ProofLoupeValue>) => void, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions): void;
}
declare global { interface HTMLElementTagNameMap { 'fd-proof-loupe': ProofLoupe } }
