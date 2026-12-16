export interface MarkupPoint { x: number; y: number }
export interface MarkupNote extends MarkupPoint { id: string; label: string }
export interface FolioMarkupChange {
  action: 'add' | 'move' | 'rename' | 'remove';
  id: string;
  source: 'pointer' | 'keyboard' | 'form';
  notes: MarkupNote[];
}
export function normalizeMarkupNotes(value: unknown): MarkupNote[];
export function projectMarkupPoint(x: number, y: number, rect: {left: number; top: number; width: number; height: number}): MarkupPoint;
export class FolioMarkupPins extends HTMLElement {
  get notes(): MarkupNote[];
  set notes(value: readonly MarkupNote[]);
  get selectedId(): string | null;
}
declare global {
  interface HTMLElementTagNameMap { 'fd-folio-markup-pins': FolioMarkupPins }
  interface HTMLElementEventMap { foliomarkupchange: CustomEvent<FolioMarkupChange> }
}
