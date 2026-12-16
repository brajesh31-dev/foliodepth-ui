# FolioDepth changelog

FolioDepth components are versioned independently. A gallery deploy does not publish a package, and a template tag is a snapshot rather than the current gallery. See the [release guide](docs/RELEASE.md) for the verification steps.

## Unreleased as packages

- **Gallery and demos:** refreshed the page shells with a light editorial palette. Each gallery card has its own artwork, with checks for unique image content.
- **Documentation:** redesigned the README around live demos, versioned install options, keyboard behavior, and a navigable documentation index.

These changes may be visible on Pages before they are included in a package or template tag. They do not alter the previously published archives.

## Verified component releases

| Component | Release | Included capability |
| --- | --- | --- |
| Scroll Card Stack | [1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/scroll-card-stack-v1.0.0) | Scroll a sequence of pinned editorial cards and unwind the stack by scrolling back. |
| Aperture Compare | [1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/aperture-compare-v1.0.0) | Reveal the boundary between two registered images with a drag or native keyboard controls. |
| Print Fan | [1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/print-fan-v1.0.0) | Pull short decks to preview selection, flick to move, or release a short gesture to settle back. |
| Proof Loupe | [1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/proof-loupe-v1.0.0) | Magnify a precise point at 2×, 3×, or 4× and pin it without losing the full proof. |
| Crop Frame | [1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/crop-frame-v1.0.0) | Move and resize a crop, fit an aspect ratio, and retain the original image data. |
| Contact Sheet Sorter | [1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/contact-sheet-sorter-v1.0.0) | Rearrange identified prints and expose the committed order rather than transient previews. |
| Plate Alignment Grid | [1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/plate-alignment-grid-v1.0.0) | Move and rotate a transparent ink layer, read its committed offsets, and cancel a provisional registration. |
| Folio Markup Pins | [1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/folio-markup-pins-v1.0.0) | Place, rename, move and remove stable proof annotations; cancel a preview without saving it. |
| Booklet Imposition | [1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/booklet-imposition-v1.0.0) | Inspect both sides of a printer sheet, mark padded blanks, and switch back to reading order. |
| Caption Fit Gauge | [1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/caption-fit-gauge-v1.0.0) | Measure actual browser wrapping and check editable caption copy against a line budget. |

## Tagged template

- [**Template 1.1.0**](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/template-v1.1.0): verified snapshot of ten components with the light gallery, installation shortcuts, deep project docs, and archive validation. A clean extraction passed installation, tests and the static build.
- [**Template 1.0.0**](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/template-v1.0.0): a reproducible starter archive. It predates several of the gallery components and is not an umbrella package. Compare the [template options](TEMPLATE.md) before choosing a starting point.
