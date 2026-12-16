# FolioDepth testing guide

The interactions are only ready when they work through the same controls a visitor uses. Unit tests cover geometry and order; real browser input checks the parts that depend on layout, focus and pointer capture.

## Contents

- [Run the local checks](#run-the-local-checks)
- [Review the interaction matrix](#review-the-interaction-matrix)
- [Reproduce a failure](#reproduce-a-failure)
- [Distinguish local and hosted evidence](#distinguish-local-and-hosted-evidence)

## Run the local checks

Use the Node version in [`.node-version`](../.node-version). From the repository root:

```sh
npm ci --ignore-scripts
npx --no-install playwright install chromium
npm test
npm run test:browser
node scripts/companions-browser.mjs
node scripts/proof-loupe-browser.mjs
node scripts/crop-frame-browser.mjs
node scripts/contact-sheet-browser.mjs
node scripts/plate-alignment-browser.mjs
node scripts/folio-markup-browser.mjs
node scripts/booklet-imposition-browser.mjs
node scripts/caption-fit-browser.mjs
node scripts/install-cards-browser.mjs
npm run build
```

The browser scripts normally launch separate local servers. Pass `FOLIODEPTH_URL` (a URL ending in `/`) to check an existing server or a deployment. If using an externally supplied Chromium executable, set `FOLIODEPTH_CHROMIUM`. Do not point any browser test at a deployment you are not authorized to exercise.

## Review the interaction matrix

| Control | Primary behavior | Regression with the highest cost |
| --- | --- | --- |
| Scroll Card Stack | Wheel or keyboard advances a sequence of overlapping cards. | Reversing scroll cannot leave a later card covering the current one. |
| Aperture Compare | Pointer or range key moves a split over registered images. | Pointer and keyboard must agree at the edges and disabled state. |
| Print Fan | A deliberate pull switches prints; a short pull returns. | A brief touch intended to leave the current print must not advance the deck. |
| Proof Loupe | Pointer locates a detail; zoom and pin keep the selected area legible. | A cancelled gesture must not leave the lens pinned at a stale position. |
| Crop Frame | Pointer and keyboard update normalized geometry. | A square preset must remain square in physical image pixels. |
| Contact Sheet Sorter | Drop or move buttons change the order of stable print IDs. | Preview and cancellation must not emit a commit; focus follows an actual move. |
| Plate Alignment Grid | Drag a layer and refine its offsets with keyboard or rotation controls. | Escape must roll back the preview, and opacity changes must not alter committed offsets. |
| Folio Markup Pins | Place or move an annotation anchored to the image, edit its text, or remove it. | A cancelled drag must not commit or emit; resizing must keep pins on the same artwork coordinates. |
| Booklet Imposition | Inspect both sides of sheets, then check the order as a reader sees it. | Every numbered page should appear on exactly one sheet side; padding remains visibly blank. |
| Caption Fit Gauge | Resize a real caption column, measure wrapping, and compare it to a line budget. | Preview must not commit the width; long and multiline text must be measured rather than clipped. |
| Gallery installation | Copy registry commands or use direct downloads. | Commands must point to the promised registry, and narrow layouts must not scroll sideways. |

When adding input, check mouse and real touch where supported, then test an equivalent action without dragging. Trigger cancellation mid-gesture and verify the committed value, event count, and focus after the interaction. In reduced motion, verify that the control still communicates its result without requiring a decorative transition. For a visual change, check image loading and legibility at both desktop and narrow widths.

## Reproduce a failure

Identify the demo URL, smallest sequence of inputs, expected committed result, actual result, viewport, and whether reduced motion was on. A screenshot may show a visual mismatch, but a log of the emitted events or an observed focus target usually distinguishes a cosmetic regression from an integration failure. If a package fails but its demo works, unpack the release archive and test the documented import in an otherwise empty directory.

## Distinguish local and hosted evidence

A pass against a local checkout establishes behavior for the files tested there. Before publishing, the hosted Quality, CodeQL, security and Pages runs must match the release candidate. Check the site's revision marker as well as the deployment job. After publishing, verify the archive checksum and registry integrity separately, then expose the install command in the gallery. See [Release and verification](RELEASE.md).
