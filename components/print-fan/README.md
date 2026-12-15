# Print Fan

An original FolioDepth component for choosing among a small deck of
physical-looking prints. The active print follows the grab, pivots and
releases into a spring settle. A short movement springs back. A long drag
or deliberate flick advances, and tapping an exposed print selects it.
Unlike Scroll Card Stack, the input is directly on the content and does
not scroll the page horizontally or change the document order.

```html
<script type="module" src="./index.js"></script>
<fd-print-fan index="0" label="Portfolio prints">
  <article data-title="First print"><img src="first.jpg" alt="First print"></article>
  <article data-title="Second print"><img src="second.jpg" alt="Second print"></article>
</fd-print-fan>
```

Use static visual content inside each print; place other interactive links
outside the deck so the grip does not compete with nested controls. Use
native **Previous** or **Next** buttons, or focus the frame and press Left,
Right, Home or End. Vertical page scrolling remains available; canceled
gestures keep the current print. Reduced motion leaves direct state and
keyboard interaction unchanged but removes layer transitions and accents.

## API

- **index**: reflected, clamped zero-based position.
- **length**: number of printable slotted nodes.
- **label**: optional accessible label on the focusable region.
- **printfanchange**: composed, bubbling event after committed user
  selection, with index, previous index and title. Programmatic writes
  are silent.
- **releaseStep(distance, velocity, width)** and **clampIndex(value, count)**
  are pure helpers.
- CSS custom properties **--pf-card**, **--pf-ratio**, **--pf-bg** and
  **--pf-paper** control sizing and mood.

The browser demo uses FolioDepth's first-party still lifes. The npm package
includes JavaScript, types, license and this guide only.

[Live demo](https://brajesh31-dev.github.io/foliodepth-ui/components/print-fan/demo.html) · [MIT license](https://github.com/brajesh31-dev/foliodepth-ui/blob/main/components/print-fan/LICENSE)
