export interface CropRectangle { x: number; y: number; width: number; height: number }
export function normalizeCrop(rect?: Partial<CropRectangle>): CropRectangle;
export function adjustCrop(rect: CropRectangle, mode: 'move' | 'resize', dx: number, dy: number): CropRectangle;
export function fitAspect(rect: CropRectangle, targetRatio: number, imageRatio: number): CropRectangle;
export class CropFrame extends HTMLElement {
  get value(): CropRectangle;
  set value(rect: Partial<CropRectangle>);
  addEventListener(type: 'cropframechange', listener: (this: CropFrame, event: CustomEvent<CropRectangle>) => void, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions): void;
}
declare global { interface HTMLElementTagNameMap { 'fd-crop-frame': CropFrame } }
