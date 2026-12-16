# Booklet Imposition Viewer

Make a saddle-stitched booklet's pagination visible before sending an export to a printer. Printer view shows left and right positions on a single flat face. Reader view shows successive left-to-right openings after folding and nesting the sheets. Neither view configures a printer or exports a PDF.

## Contents

- [Inspect a ten-page booklet](#inspect-a-ten-page-booklet)
- [Run it in an existing page](#run-it-in-an-existing-page)
- [Check printer and reader pairs](#check-printer-and-reader-pairs)
- [Use pointer, touch, or keyboard](#use-pointer-touch-or-keyboard)
- [Read and store viewer state](#read-and-store-viewer-state)
- [Confirm output separately](#confirm-output-separately)

## Inspect a ten-page booklet

Open the [coastal field guide demo](https://brajesh31-dev.github.io/foliodepth-ui/components/booklet-imposition/demo.html). Ten logical pages fill twelve physical positions across three sheets. The remaining two positions are labeled **Blank padding**. In Reader view, **Outside cover** represents the missing facing page at the beginning or end; it is not a counted blank.

## Run it in an existing page

Import the [standalone module](https://brajesh31-dev.github.io/foliodepth-ui/components/booklet-imposition/index.js), then provide the logical page count. No images are required, and the sample lighthouse illustration is not in the package.

```html
<script type="module" src="./booklet-imposition.js"></script>
<fd-booklet-imposition page-count="10"></fd-booklet-imposition>
```

`pageCount` is clamped from 1 to 400 and defaults to 10. Cover pages must already be included in that logical count. A fractional value is truncated. Set `--booklet-paper`, `--booklet-ink`, and `--booklet-accent` to theme the diagram; `--booklet-pattern` accepts a CSS image value for optional decorative artwork.

## Check printer and reader pairs

For a left-to-right booklet, count sheets from the outside in. Each sheet has two positions on each face:

| Ten-page example | Front, left → right | Back, left → right |
| --- | --- | --- |
| Sheet 1, outside | Blank, 1 | 2, Blank |
| Sheet 2 | 10, 3 | 4, 9 |
| Sheet 3, center | 8, 5 | 6, 7 |

With padded count `N` and zero-based sheet index `s`, the front positions are `N − 2s` and `1 + 2s`. The back positions are `2 + 2s` and `N − 1 − 2s`. Any numbered position beyond the supplied count becomes `null`. Reader view starts `[null, 1]`, then uses even/odd pairs `[2, 3]`, `[4, 5]`, and so on, ending at the final padded slot plus the outside cover.

## Use pointer, touch, or keyboard

| Task | Controls |
| --- | --- |
| Move through sheets | Previous/Next buttons, native Sheet select, Left/Right on the viewer, or a horizontal swipe. |
| Turn the flat sheet | Front or Back button; Space or Enter when the flat sheet is focused. |
| See logical openings | Reader view; Previous/Next opening, Left/Right, or swipe. |
| Jump to an end | Home or End while the viewer is focused. |
| Change the source count | Logical pages input. |

The position announcement updates on a committed change. A horizontal pull tilts the paper to preview a turn without changing the selected sheet or opening. Release after a deliberate swipe to commit, or release a short pull or press Escape to settle without changing the selection. Vertical scrolling does not turn pages. Reduced motion removes the brief simulated fold/turn while preserving both modes and all controls.

## Read and store viewer state

The element exposes `pageCount`, one-based `sheet`, `side`, `view`, and one-based padded `readerPage`. The `value` snapshot contains those values plus `paddedCount`, `sheetCount`, and the active left/right `pages` pair. The `bookletimpositionchange` event bubbles and composes. Its detail contains a fresh snapshot plus the input `source`. Programmatic setters do not emit a change. Printer and reader positions are retained independently when switching views.

The pure functions `normalizePageCount(value)`, `imposeSheet(pageCount, sheet, side)`, and `readerSpread(pageCount, page)` work without the browser, for example in an editorial preflight script.

## Confirm output separately

This is a planning visualization for nested, folded left-to-right signatures. It does not model bleed, crop marks, creep, printer rotation, separate covers, right-to-left binding, multiple signatures, or duplex feed settings. Check the exported PDF and print a folded test proof before committing production paper.
