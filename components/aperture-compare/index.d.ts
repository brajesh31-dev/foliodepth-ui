export function normalizePosition(value:unknown):number;
export function pointerPosition(pointerX:number,left:number,width:number):number;
export interface ApertureChangeDetail { value:number }
export declare class ApertureCompare extends HTMLElement {
  value:number;
  disabled:boolean;
}
declare global {
  interface HTMLElementTagNameMap {'fd-aperture-compare':ApertureCompare}
  interface HTMLElementEventMap {'aperturechange':CustomEvent<ApertureChangeDetail>}
}
