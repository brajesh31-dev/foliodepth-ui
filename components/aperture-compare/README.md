# Aperture Compare

An original FolioDepth comparison control. Drag across the image itself.
A warm-toned divider marks the revealed fraction; releasing it adds a brief
contact accent, rather than animating the entire screen. The same reveal
position is available from a native range for keyboard users.

```html
<script type="module" src="./index.js"></script>
<fd-aperture-compare value="48" label="Compare exposures">
  <img slot="before" src="warm.jpg" alt="Warm exposure">
  <img slot="after" src="cool.jpg" alt="Cool exposure">
</fd-aperture-compare>
```

Use aligned, equal-aspect images for a pixel-to-pixel comparison. The
component does not fetch, edit, upload, or persist images. The accompanying
demo grades two exposures of an original FolioDepth still life in CSS.
Demo assets are not included in the npm archive.

## API

- **value**: integer percentage, bounded to 0–100. Defaults to 50.
- **label**, **before-label**, **after-label**: accessible slider label and
  the two printed captions.
- **disabled**: disables pointer and keyboard edits. Programmatic sets still
  update the view without firing a user event.
- **aperturechange**: bubbling, composed event. The current number is
  `event.detail.value`. A canceled pointer gesture restores its initial
  position; listeners are notified if that rolls back a live edit.
- CSS tokens: `--ap-ratio`, `--ap-radius`, `--ap-color`, `--ap-metal`.

Tab to the proof and use arrows, Home, or End. Vertical touch scrolling
remains available. Reduced motion keeps positioning and values intact.
This is an independent original component; no Marketplace artwork or code
is bundled.

[Live demo](https://brajesh31-dev.github.io/foliodepth-ui/components/aperture-compare/demo.html) · [MIT license](https://github.com/brajesh31-dev/foliodepth-ui/blob/main/components/aperture-compare/LICENSE)
