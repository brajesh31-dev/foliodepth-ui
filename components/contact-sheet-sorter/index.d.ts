export interface ContactSheetPrint { id: string; src: string; label: string; alt?: string }
export interface SheetOrderDetail {
  id: string;
  from: number;
  to: number;
  source: 'pointer' | 'keyboard' | 'buttons';
  order: string[];
}
export function movePrint<T>(order: readonly T[], from: number, to: number): T[];
export class ContactSheetSorter extends HTMLElement {
  get items(): Required<ContactSheetPrint>[];
  set items(value: readonly ContactSheetPrint[]);
}
declare global {
  interface HTMLElementTagNameMap { 'fd-contact-sheet-sorter': ContactSheetSorter }
  interface HTMLElementEventMap { sheetorderchange: CustomEvent<SheetOrderDetail> }
}
