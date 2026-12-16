# Plate Alignment Grid

Register a transparent print layer over a reference. Translate and rotate the overlay without changing the underlying files. The component exposes committed offsets for proofing notes, calibration presets, or an existing editor.

## Contents

- [Try the study](#try-the-study)
- [Integrate the component](#integrate-the-component)
- [Move and rotate without dragging](#move-and-rotate-without-dragging)
- [Store registration values](#store-registration-values)
- [Rendering and limits](#rendering-and-limits)

## Try the study

Open the [registration desk](https://brajesh31-dev.github.io/foliodepth-ui/components/plate-alignment-grid/demo.html). The red separation starts offset and rotated. Align a corner mark with coarse movements, then use the smaller directional and rotation steps to refine the registration.

## Integrate the component

Use the [standalone module](https://brajesh31-dev.github.io/foliodepth-ui/components/plate-alignment-grid/index.js). Supply two aligned image canvases with the same aspect ratio; the overlay needs a transparent background for ink-on-paper blending. Images are normal browser requests and are not included in the runtime package.

```html
<script type="module" src="./plate-alignment-grid.js"></script>
<fd-plate-alignment-grid id="proof">
  <img slot="reference" src="./substrate.jpg" width="540" height="720" alt="Blue reference impression">
  <img slot="overlay" src="./red-ink.svg" width="540" height="720" alt="Red separation">
</fd-plate-alignment-grid>
```

## Move and rotate without dragging

| Input | Result |
| --- | --- |
| Drag or touch the plate | Translates the overlay and commits only on release. |
| Cancel or press Escape during a drag | Restores the previous position without emitting an event. |
| Arrow key or directional buttons | Nudges the overlay by 0.25 percentage points. |
| Shift + arrow | Moves by 2 percentage points. |
| Alt + Left/Right or rotation buttons | Rotates by a quarter of a degree; Shift increases the keyboard step. |
| Overlay slider | Changes visual blending without changing registration geometry. |
| Zero offsets | Restores a centered, unrotated overlay. |

The controls have visible focus and named buttons. The committed position is announced separately from the drag preview. Reduced motion removes the short confirmation accent without disabling editing.

## Store registration values

`value` is a fresh object with `x` and `y` in percentage points of the plate dimensions, and `angle` in degrees. Translation clamps to ±25 and rotation to ±12. Programmatically setting `value` does not emit a change. The bubbling, composed `platealignmentchange` event carries the three coordinates and a `source` for an actual user change, not for a discarded preview.

## Rendering and limits

The plotting surface is 3:4. Use images prepared for the same exact canvas and origin, including any intended registration marks. Registration is visual and does not alter image pixels or export a merged file. For affine warping, changing scale or production print tolerances, store the reported offsets and pass them to a dedicated proofing tool.
