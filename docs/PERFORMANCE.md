# FolioDepth performance

Measure the gallery, the individual demo, and the installable package separately. Gallery thumbnails, full-resolution proofing images, and package code have different loading costs. A small package does not imply a small demo.

## Contents

- [Local reference measurements](#local-reference-measurements)
- [Repeat the size and cold-load checks](#repeat-the-size-and-cold-load-checks)
- [Profile rendering and scheduling](#profile-rendering-and-scheduling)
- [Review a performance change](#review-a-performance-change)

## Local reference measurements

These are observations from a local static build of checkout `58aac27afe19392cbc7de9cdd031d7b3450bd646`, with desktop Chromium 159.0.8154.59, an empty browser context per navigation, no scroll, and the repository's local server. The checkout had nine gallery components. Record new observations for later candidates; this table is not a release gate or field benchmark.

| Surface | Viewport | Document plus resource bodies | Image bodies |
| --- | --- | ---: | ---: |
| Gallery | 390 × 844 | 646,118 B | 625,285 B across 7 images |
| Gallery | 1366 × 900 | 667,495 B | 646,662 B across 9 images |
| Proof Loupe demo | 390 × 844 | 371,646 B | 356,947 B across 1 image |
| Scroll Card Stack demo | 390 × 844 | 280,781 B | 264,020 B across 4 images |

The whole static output was 2,229,317 bytes across 93 files. That total includes docs and assets not requested by any one route. The route figures sum `decodedBodySize` from Navigation and Resource Timing after the initial load settled. They exclude HTTP overhead, not-yet-requested lazy images, and decoded pixel memory. Lazy-load boundaries vary by browser, viewport, and network state. Neither these numbers nor a local trace are production measurements for mobile hardware.

At the same checkout, `npm pack --dry-run --json` reported 6,200 B packed / 15,481 B unpacked for Proof Loupe, 7,100 B / 16,598 B for Scroll Card Stack, and 8,622 B / 23,408 B for Booklet Imposition. These are local candidate pack measurements, not registry checks, historical archive sizes, or publishing claims.

## Repeat the size and cold-load checks

Install the development tooling and build from the repository root, using the runtime in [`.node-version`](../.node-version). Serve only the built output so an asset that exists in the checkout but was omitted by staging cannot hide a deployment error:

```sh
npm ci --ignore-scripts
npm run build
PORT=4177 node scripts/serve.mjs dist
```

In a fresh browser context for each route, open `http://127.0.0.1:4177/` or the selected demo. Set the viewport before navigating. Record the first load before scrolling, then make a separate pass that scrolls through all cards. In DevTools, keep caching disabled during recording and look for duplicate requests, image decodes, and layout shifts. To summarize local response bodies without mistaking them for compressed transfer sizes, run:

```js
const entries = [
  ...performance.getEntriesByType('navigation'),
  ...performance.getEntriesByType('resource'),
];
const sizes = (items) => items.reduce((sum, item) => sum + item.decodedBodySize, 0);
const images = entries.filter((entry) => entry.initiatorType === 'img');
console.table({ all: { requests: entries.length, bytes: sizes(entries) },
                images: { requests: images.length, bytes: sizes(images) } });
```

Use the following commands to repeat the filesystem and pack measurements from the same revision:

```sh
find dist -type f -exec wc -c {} + | awk '$2 != "total" {n++; bytes+=$1} END {print n, bytes}'
npm pack --dry-run --json ./components/proof-loupe ./components/scroll-card-stack ./components/booklet-imposition
```

Use `size`, `unpackedSize`, and `files` from the pack report. Look for demo images, tests, or an unrelated component's runtime in the packed file list. If the question is about CDN transport, measure the deployed route separately and record its exact revision, cache state, and transfer bytes; do not substitute localhost body sizes.

## Profile rendering and scheduling

Profile a reproducible action, not idle time alone. In the Performance panel, record a steady scroll through Scroll Card Stack and back, a drag across the Contact Sheet Sorter, and a move, cancel, and commit on a proof. Compare before and after on the same browser version, viewport, input, throttling settings, and asset set.

| Path to watch | Existing behavior | What to inspect before changing it |
| --- | --- | --- |
| [Scroll Card Stack](../components/scroll-card-stack/index.js) | Passive scroll input queues at most one pending animation frame; an intersection observer limits nearby work when available. Resize and preference changes reconfigure the stack. | Look for repeated geometry reads or unnecessary style writes per frame. Scroll away and detach the element; neither should leave a repeating paint loop. Returning, reversing direction, and focusing a card still need correct ordering. |
| [Contact Sheet Sorter](../components/contact-sheet-sorter/index.js) | The drag path updates a ghost, measures the grid, and checks candidate card rectangles. The reordered nodes and status are committed on drop. | Record traces with the intended number of items. If measurements dominate, separate layout reads from visual writes or reuse valid geometry until resize, scroll, or content changes. Preserve cancellation, keyboard moves, and final drop accuracy. |
| [Print Fan](../components/print-fan/index.js) and [Proof Loupe](../components/proof-loupe/index.js) | Resize observation updates dimensions; pointer changes update the preview. The loupe uses the proof image at a larger scale. | Inspect image decoding, style work during pointer movement, and any observer feedback loop. Do not keep requesting high-resolution artwork on each move. Distinguish a slow initial decode from slow positioning. |
| [Crop Frame](../components/crop-frame/index.js) and [Plate Alignment Grid](../components/plate-alignment-grid/index.js) | Movement previews while input is active. Commit effects have a short, bounded animation and are not the mechanism that commits the value. | Trace repeated commits and cancellation. When reduced motion is on, confirm the same final geometry or registration with less visual movement. Confirm that changes to the visual effect do not move the commit boundary. |

Look at the frame timeline, main-thread tasks, style/layout events, and paints. If you introduce frame coalescing, consume the last input sample for the final commit and clean up pending work on cancellation or disconnection. Verify that the canceled gesture does not publish a value and that keyboard or direct button actions still work. Reduced motion is a user preference, not a substitute for optimizing the normal path.

## Review a performance change

- Attach the baseline revision, candidate revision, browser version, viewport, input, cache and throttling settings, and a trace or network export. Compare equivalent cold loads.
- Explain any added request or package byte growth. Prefer route-specific art and explicit image dimensions; preserve useful proof detail rather than flattening every image to one resolution. See the [asset pipeline](ASSET_PIPELINE.md).
- Re-run the [browser suites](TESTING.md) for the changed gesture and install cards. Confirm expected commit count, cancellation, responsive fit, and keyboard parity; a faster trace does not compensate for a behavior regression.
- Repeat the mount/unmount or leave/return path if you changed listeners, animations, or observers. Record any offscreen or idle work that remains and why it is necessary.
- When reporting a hosted result, open the deployed revision marker and record exactly what was checked there. Keep package verification separate using the [release guide](RELEASE.md).
