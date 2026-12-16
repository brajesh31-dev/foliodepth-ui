# Contact Sheet Sorter

Arrange a set of photographic prints and hand the surrounding application a stable, ordered list of IDs. The component keeps preview state separate from committed order so a cancelled drag cannot accidentally save a new sequence.

## Contents

- [Try the demo](#try-the-demo)
- [Use the standalone module](#use-the-standalone-module)
- [Read the committed order](#read-the-committed-order)
- [Interaction and accessibility](#interaction-and-accessibility)
- [Styling and limits](#styling-and-limits)

## Try the demo

Open the [editing table](https://brajesh31-dev.github.io/foliodepth-ui/components/contact-sheet-sorter/demo.html). Move the sealed binding print after the studio tools. The shot list changes on release, not while hovering over another print.

## Use the standalone module

[Download the JavaScript module](https://brajesh31-dev.github.io/foliodepth-ui/components/contact-sheet-sorter/index.js) and serve it from your own site. The module does not need a framework or a dependency bundle. Supply your own image URLs; the demonstration photographs are not included in the component package.

```html
<fd-contact-sheet-sorter></fd-contact-sheet-sorter>
<script type="module">
  import './contact-sheet-sorter.js';
  const sheet = document.querySelector('fd-contact-sheet-sorter');
  sheet.items = [
    { id: 'cover', src: './cover.jpg', label: 'Cover', alt: 'The blue book cover' },
    { id: 'spine', src: './spine.jpg', label: 'Spine', alt: 'Stitched binding' },
  ];
  sheet.addEventListener('sheetorderchange', event => {
    console.log(event.detail.order);
  });
</script>
```

IDs must be unique, nonempty strings. Use identifiers that survive a reorder, not array indices. Assigning `items` replaces the current sequence, cancels any pending drag, and does not emit a user change. Reading it returns fresh records.

## Read the committed order

The bubbling, composed `sheetorderchange` event reports the moved `id`, zero-based `from` and `to` indices, input `source` (`pointer`, `keyboard`, or `buttons`), and the complete ordered ID array. No event fires for cancellation or a no-op. This lets applications sync to an editor store or provide their own undo without watching pointer events.

## Interaction and accessibility

| Input | Behavior |
| --- | --- |
| Mouse or touch | Hold a print and move it to a destination. A lifted proof follows the pointer and the destination is outlined. |
| Escape or pointer cancellation | Remove the preview and leave the original order intact. |
| Left/Right on a focused print | Move one position earlier or later in the sequence. |
| Home/End on a focused print | Move to the start or end of the sequence. |
| Earlier/Later controls | Reorder without dragging, including on touch devices and with assistive technology. |

Focus follows the moved print, and a polite status announces its new position. Reduced motion keeps the drag proxy upright. On touch, start scrolling from outside a print, since the print itself reserves direct manipulation.

## Styling and limits

Set `--sheet-paper`, `--sheet-ink`, and `--sheet-accent` to integrate with surrounding styles. Keep the accent visible against the paper. This control does not persist changes, upload images, or reorder files on disk. Use it for a small editorial set; for long or virtualized collections, provide an additional list-based editing surface.
