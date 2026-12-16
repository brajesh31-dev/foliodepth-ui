export interface PlateAlignment { x: number; y: number; angle: number }
export interface PlateAlignmentChange extends PlateAlignment {
  source: 'pointer' | 'keyboard' | 'button' | 'reset';
}
export function normalizeAlignment(value?: Partial<PlateAlignment> | null): PlateAlignment;
export function alignBy(value: Partial<PlateAlignment> | null, delta?: Partial<PlateAlignment> | null): PlateAlignment;
export function projectPointer(value: Partial<PlateAlignment> | null, dx: number, dy: number, width: number, height: number): PlateAlignment;
export class PlateAlignmentGrid extends HTMLElement {
  get value(): PlateAlignment;
  set value(next: Partial<PlateAlignment>);
}
declare global {
  interface HTMLElementTagNameMap { 'fd-plate-alignment-grid': PlateAlignmentGrid }
  interface HTMLElementEventMap { platealignmentchange: CustomEvent<PlateAlignmentChange> }
}
