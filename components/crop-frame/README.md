# Crop Frame

Choose which part of an editorial image belongs in a layout, without modifying the original. Drag the selection, resize it from the bottom-right, or fit it to a publication aspect ratio. Keyboard users can move and resize the same rectangle.

## Contents

- [Add the control](#add-the-control)
- [Movement, sizing, and presets](#movement-sizing-and-presets)
- [Read and restore a crop](#read-and-restore-a-crop)
- [Visual and accessibility considerations](#visual-and-accessibility-considerations)

## Add the control

Load the standalone module or import the component package after publication. Supply one direct image child. The image should render with its natural aspect ratio; stretching or cropping it separately would change the coordinate mapping.

```html
<script type="module" src="./index.js"></script>
<fd-crop-frame label="Crop the cover photograph">
  <img src="./cover.jpg" width="540" height="720" alt="A sealed letter on a stack of field notebooks">
</fd-crop-frame>
```

## Movement, sizing, and presets

Grab the center of the frame to move it. Drag the bottom-right handle to resize while keeping the top-left point fixed. The frame stays inside the image. A release commits the position; canceling a captured move returns to the previous crop. When using touch, page scrolling can begin outside the active frame.

Tab to either handle and use the arrow keys, with Shift for bigger steps. The presets fit the current selection around its previous center to square, portrait 4:5 or landscape 3:2, accounting for the actual image proportions before fitting to its edges. Presets are one-time adjustments, not a locked ratio. Reset restores the starting rectangle. The brief visual commit accent is disabled for reduced motion.

## Read and restore a crop

The `value` property returns fractions of the image: `{ x, y, width, height }`. The origin is top-left. Assign it to restore a known rectangle; assignments are silent and constrained to the image. Convert to natural image pixels in the consumer when needed: multiply horizontal fields by the natural width and vertical fields by the natural height, specifying your rounding convention.

```js
const frame = document.querySelector('fd-crop-frame');
frame.addEventListener('cropframechange', event => updatePreview(event.detail));
frame.value = { x: 0.15, y: 0.22, width: 0.55, height: 0.62 };
```

`cropframechange` bubbles and crosses the shadow boundary when a genuine user change is committed. It does not fire for temporary movement or cancellation. The component does not upload the source or generate cropped image bytes; applications decide whether to preview, store, or apply the rectangle.

## Visual and accessibility considerations

Retain a focus style and a clearly visible corner when customizing the `surface` and `frame` parts. The theme tokens are `--crop-accent` and `--crop-paper`. Use alternative text on the image itself. The control supplies separate accessible names for moving and resizing, and announces committed values instead of reporting each pixel of a drag.
