# Proof Loupe

Inspect a point on a print without replacing the whole screen with a zoomed image. The lens keeps the contact point under the user's hand or at a pinned coordinate. Use it for image QA, texture samples, material catalogs and scanned originals. It magnifies one image and does not compare exposures or perform imaging transformations.

## Contents

- [Add a loupe](#add-a-loupe)
- [Pointer, touch and keyboard](#pointer-touch-and-keyboard)
- [State and events](#state-and-events)
- [Images, styling and limits](#images-styling-and-limits)

## Add a loupe

Copy the standalone module or import the package after publication. Import once to register only `fd-proof-loupe`. Supply one direct `img` child, meaningful alternative text, and truthful intrinsic dimensions so the proof does not shift while loading. Serve the demo over HTTP.

```html
<script type="module" src="./index.js"></script>
<fd-proof-loupe label="Inspect the linen paper proof">
  <img src="./linen-proof.jpg" width="540" height="720" alt="A paper proof showing linen grain and an engraved title">
</fd-proof-loupe>
```

## Pointer, touch and keyboard

Hover gives a temporary preview. Hold and move to inspect another point, then release to pin it. Touch works directly on the image. Start a vertical page scroll outside the inspection surface while using touch. Canceling a captured movement restores the earlier committed point instead of accidentally recording a defect location.

Focus the proof with Tab and move with arrow keys. Hold Shift for larger steps. Enter or Space toggles the pin, and Escape cancels a drag or removes the pin. Magnification offers 2×, 3× and 4×. Changing zoom does not change the stored location. Reset returns to the center at 2× and removes the pin. The position readout updates only on deliberate state changes, not on every hover pixel.

## State and events

`element.value` returns a fresh object with `x` and `y` as normalized numbers from 0 to 1, the selected `zoom`, and a `pinned` Boolean. A `proofloupechange` event bubbles and crosses the shadow boundary after a user commits a point or changes the controls. Its `detail` is the new value. Preview, pointer cancellation, and hover never emit a change.

## Images, styling and limits

The lens samples the browser-selected source image, so supply enough resolution for your target magnification. It cannot recover detail absent in the source. The original and magnified image use the same aspect ratio; do not crop the slotted image with `object-fit`. Image requests follow normal browser image loading and are not read into a canvas or sent to a service. There is no idle animation loop, no required sound, and no dependency on another FolioDepth control.

The `surface` and `lens` shadow parts support integration styling. Color tokens are `--loupe-ink`, `--loupe-paper` and `--loupe-rule`. Preserve a visible focus outline, readable controls and an equivalent keyboard flow when retheming. The sample print is first-party demonstration artwork and is not included in the package tarball.
