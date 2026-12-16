export type BookletSide = 'front' | 'back';
export type BookletView = 'printer' | 'reader';
export type BookletPagePair = [number | null, number | null];
export interface BookletValue {
  pageCount: number; paddedCount: number; sheet: number; sheetCount: number;
  side: BookletSide; view: BookletView; readerPage: number; pages: BookletPagePair;
}
export interface BookletImpositionChange extends BookletValue { source: 'button' | 'keyboard' | 'pointer' | 'select' }
export function normalizePageCount(value?: unknown): number;
export function imposeSheet(pageCount: number, sheet?: number, side?: BookletSide): BookletPagePair;
export function readerSpread(pageCount: number, page?: number): BookletPagePair;
export class BookletImposition extends HTMLElement {
  pageCount: number; sheet: number; side: BookletSide; view: BookletView; readerPage: number;
  readonly value: BookletValue;
}
declare global {
  interface HTMLElementTagNameMap { 'fd-booklet-imposition': BookletImposition }
  interface HTMLElementEventMap { bookletimpositionchange: CustomEvent<BookletImpositionChange> }
}
