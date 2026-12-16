# Caption Fit Gauge

Fit a caption to a real browser column. Edit the copy, pull the right-hand rule, and watch the actual paragraph wrap. The tool distinguishes the available measure from the number of lines the layout can spend.

## Contents

- [Try the almanac proof](#try-the-almanac-proof)
- [Add the component](#add-the-component)
- [Fit copy without dragging](#fit-copy-without-dragging)
- [Read the browser measurement](#read-the-browser-measurement)
- [Integrate committed layout state](#integrate-committed-layout-state)

## Try the almanac proof

Open the [Night Almanac demo](https://brajesh31-dev.github.io/foliodepth-ui/components/caption-fit-gauge/demo.html). The paragraph starts at 66% width with a five-line budget. Narrow the measure, then shorten copy or widen the measure to reveal what affects the wrap. The proof is a separate, optional illustration; the caption column changes width, not the artwork.

## Add the component

Import the [standalone module](https://brajesh31-dev.github.io/foliodepth-ui/components/caption-fit-gauge/index.js). Include an optional proof image with intrinsic dimensions and appropriate alternative text.

```html
<script type="module" src="./caption-fit-gauge.js"></script>
<fd-caption-fit-gauge id="gauge">
  <img slot="proof" src="./sky-survey.jpg" width="760" height="410" alt="Observation paths on a celestial proof">
</fd-caption-fit-gauge>
```

```js
const gauge = document.querySelector('#gauge');
gauge.text = 'A copper crescent marks the first clear night of the survey.';
gauge.width = 68;
gauge.lineBudget = 3;
```

## Fit copy without dragging

| Task | Pointer or touch | Keyboard and native controls |
| --- | --- | --- |
| Adjust the measure | Drag the edge; it catches nearby five-percent marks. | Use **Column width**, or focus the handle and press arrows. |
| Make a coarse or exact move | Follow the width and wrap readout while pulling. | Shift + arrow moves five points; Home/End goes to a limit. |
| Discard a provisional width | Cancel the captured pointer. | Escape restores the earlier committed width. |
| Adjust content or budget | Enter copy and change the budget. | Use the native **Caption text** textarea and **Line budget** number field. |

The visual readout follows the drag. The live status does not announce every provisional line count. A width becomes committed on release; the keyboard and range commit as you use them. Reduced motion suppresses the brief registration accent, not the layout or measurement.

## Read the browser measurement

`lineCount` comes from the rendered caption height after subtracting vertical padding, divided by its known 24 CSS pixel line height. The paragraph wraps normal words, preserves deliberate line breaks, and can wrap long unbroken tokens. A terminal newline counts as the final blank line; an empty caption has zero lines. No average-character estimate is used. The caption stays visible when over budget rather than clipping editorial copy.

The measure adapts to its parent: a ResizeObserver observes the deck width, while captions are measured again on text changes, committed width changes, and local font loads. `measuredWidth` is the usable text width in CSS pixels, excluding horizontal padding. Set `--caption-font` and `--caption-text-size` to match an editorial family and size; keep the component's fixed line height intact. If you need PDF point metrics, hyphenation rules from a publishing app, or hard copyfit constraints, verify the final typeset export separately.

## Integrate committed layout state

`text` returns plain text capped at 3,000 characters; `width` is the integer percentage from 30 to 100; `lineBudget` is a whole number from 1 to 12. The `value` getter returns a fresh object with those fields plus `lineCount`, `overflow`, `overflowLines`, and `measuredWidth`. Dispatching or consuming a layout event does not save the caption anywhere.

The bubbling and composed `captionfitchange` event includes that snapshot plus `action` and `source`. Programmatic assignments, responsive relayout, and cancelled/no-op drags do not emit user changes. The element inserts user text as text, never HTML. The component neither uploads nor stores the caption or proof.
