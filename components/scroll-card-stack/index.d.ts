export interface StackPoseOptions {
  travel?: number; tilt?: number; depth?: number; lift?: number;
}
export interface StackPose {
  enter: number; opacity: number; y: number; x: number; angle: number; scale: number;
}
export interface StackChangeDetail { index: number; previous: number; total: number; }
export declare function getStackPose(index:number, progress:number, options?:StackPoseOptions):StackPose;
export declare class ScrollCardStack extends HTMLElement {
  readonly activeIndex:number;
  readonly cardCount:number;
  showCard(index:number, options?:{behavior?:'smooth'|'instant'}):void;
}
declare global {
  interface HTMLElementTagNameMap {'fd-scroll-card-stack':ScrollCardStack}
  interface HTMLElementEventMap {'stackchange':CustomEvent<StackChangeDetail>}
}
