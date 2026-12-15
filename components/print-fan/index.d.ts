export function clampIndex(value:unknown,count:number):number;
export function releaseStep(distance:number,velocity:number,width:number):number;
export interface PrintFanChange {index:number;previous:number;title:string}
export declare class PrintFan extends HTMLElement {index:number;readonly length:number}
declare global{
 interface HTMLElementTagNameMap {'fd-print-fan':PrintFan}
 interface HTMLElementEventMap {'printfanchange':CustomEvent<PrintFanChange>}
}
