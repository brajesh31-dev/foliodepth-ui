export interface CaptionFitValue {
  text: string; width: number; lineBudget: number; lineCount: number;
  overflow: boolean; overflowLines: number; measuredWidth: number;
}
export interface CaptionFitChange extends CaptionFitValue {
  action: 'text' | 'width' | 'budget';
  source: 'form' | 'pointer' | 'keyboard';
}
export function normalizeCaptionWidth(value?: unknown): number;
export function normalizeCaptionBudget(value?: unknown): number;
export function normalizeCaptionText(value: unknown): string;
export function projectCaptionWidth(start: unknown, delta: number, available: number): number;
export class CaptionFitGauge extends HTMLElement {
  text: string; width: number; lineBudget: number;
  readonly value: CaptionFitValue;
}
declare global {
  interface HTMLElementTagNameMap { 'fd-caption-fit-gauge': CaptionFitGauge }
  interface HTMLElementEventMap { captionfitchange: CustomEvent<CaptionFitChange> }
}
