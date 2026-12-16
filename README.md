<div align="center">

# FolioDepth UI

**A print desk for the browser.** Put an image under glass, line up two proofs, arrange a sheet of contact prints, or mark corrections directly on an image. Each control works on its own, with no framework required.

[**Explore the live gallery ↗**](https://brajesh31-dev.github.io/foliodepth-ui/) · [Browse component releases](https://github.com/brajesh31-dev/foliodepth-ui/releases) · [Start from the repository template](https://github.com/brajesh31-dev/foliodepth-ui/generate)

[![Quality workflow status](https://github.com/brajesh31-dev/foliodepth-ui/actions/workflows/quality.yml/badge.svg?branch=main)](https://github.com/brajesh31-dev/foliodepth-ui/actions/workflows/quality.yml)
[![Gallery deployment workflow status](https://github.com/brajesh31-dev/foliodepth-ui/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/brajesh31-dev/foliodepth-ui/actions/workflows/pages.yml)
[![CodeQL workflow status](https://github.com/brajesh31-dev/foliodepth-ui/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/brajesh31-dev/foliodepth-ui/actions/workflows/codeql.yml)

<a href="https://brajesh31-dev.github.io/foliodepth-ui/components/aperture-compare/demo.html"><img src="components/aperture-compare/demo-assets/gallery.jpg" alt="A leaf proof shown in two registered ink treatments" width="208"></a>
<a href="https://brajesh31-dev.github.io/foliodepth-ui/components/proof-loupe/demo.html"><img src="components/proof-loupe/demo-assets/gallery.jpg" alt="A brass loupe enlarging the hatching in a fern print" width="208"></a>
<a href="https://brajesh31-dev.github.io/foliodepth-ui/components/contact-sheet-sorter/demo.html"><img src="components/contact-sheet-sorter/demo-assets/gallery.jpg" alt="A contact sheet of a print block, roller, folded stock, and clip" width="208"></a>

</div>

FolioDepth is for editorial tools, portfolios, and visual archives. A scroll-driven story can stay part of the page; a crop can stay a rectangle instead of rewriting image pixels. Use a single Web Component for the task at hand, bring your own images, and leave the demo artwork out of production.

## Contents

- [🖼️ Choose a component](#choose-a-component)
- [📦 Install and integrate](#install-and-integrate)
- [⌨️ Interaction and accessibility](#interaction-and-accessibility)
- [🧪 Develop and verify](#develop-and-verify)
- [🗂️ Use the repository template](#use-the-repository-template)
- [📚 Documentation and support](#documentation-and-support)
- [⚖️ License and artwork](#license-and-artwork)

## Choose a component

| Component guide | What you can do | Try it |
| --- | --- | --- |
| [Scroll Card Stack](components/scroll-card-stack/README.md) | Stage a short editorial story with cards that rise into a pinned stack and unwind as you scroll back. | [Scroll the collection ↗](https://brajesh31-dev.github.io/foliodepth-ui/components/scroll-card-stack/demo.html) |
| [Aperture Compare](components/aperture-compare/README.md) | Reveal the boundary between two aligned images without moving your gaze between panels. | [Compare the maple proof ↗](https://brajesh31-dev.github.io/foliodepth-ui/components/aperture-compare/demo.html) |
| [Print Fan](components/print-fan/README.md) | Select from a short deck: pull to preview, flick to advance, or let a small gesture settle back. | [Turn the prints ↗](https://brajesh31-dev.github.io/foliodepth-ui/components/print-fan/demo.html) |
| [Proof Loupe](components/proof-loupe/README.md) | Inspect an exact spot at 2×, 3×, or 4× without losing your place in the whole image. | [Examine the fern engraving ↗](https://brajesh31-dev.github.io/foliodepth-ui/components/proof-loupe/demo.html) |
| [Crop Frame](components/crop-frame/README.md) | Compose a bounded crop, resize from a corner, or fit a precise aspect ratio while retaining the source pixels. | [Frame the poppy still life ↗](https://brajesh31-dev.github.io/foliodepth-ui/components/crop-frame/demo.html) |
| [Contact Sheet Sorter](components/contact-sheet-sorter/README.md) | Rearrange a set of prints with stable IDs and get one committed order, not a stream of hover updates. | [Sequence the contact sheet ↗](https://brajesh31-dev.github.io/foliodepth-ui/components/contact-sheet-sorter/demo.html) |
| [Plate Alignment Grid](components/plate-alignment-grid/README.md) | Translate and rotate a transparent ink plate over a fixed reference, then save the exact registration. | [Align two ink passes ↗](https://brajesh31-dev.github.io/foliodepth-ui/components/plate-alignment-grid/demo.html) · [Standalone JS](https://brajesh31-dev.github.io/foliodepth-ui/components/plate-alignment-grid/index.js) |
| [Folio Markup Pins](components/folio-markup-pins/README.md) | Anchor editable review notes to a specific detail without changing the image. | [Annotate the proof ↗](https://brajesh31-dev.github.io/foliodepth-ui/components/folio-markup-pins/demo.html) · [Standalone JS](https://brajesh31-dev.github.io/foliodepth-ui/components/folio-markup-pins/index.js) |
| [Booklet Imposition](components/booklet-imposition/README.md) | See which pages share a print sheet, flip it over, and check the finished reading order. | [Fold a booklet ↗](https://brajesh31-dev.github.io/foliodepth-ui/components/booklet-imposition/demo.html) · [Standalone JS](https://brajesh31-dev.github.io/foliodepth-ui/components/booklet-imposition/index.js) |
| [Caption Fit Gauge](components/caption-fit-gauge/README.md) | Check how many lines a caption takes at an editable width and see when it exceeds its budget. | [Fit the caption ↗](https://brajesh31-dev.github.io/foliodepth-ui/components/caption-fit-gauge/demo.html) · [Standalone JS](https://brajesh31-dev.github.io/foliodepth-ui/components/caption-fit-gauge/index.js) |

Use a plain list when readers need to scan a long collection, or a side-by-side layout when two prints cannot share the same crop. These controls work best when the gesture serves the task.

## Install and integrate

| Route | Choose this when | What to do |
| --- | --- | --- |
| 📦 **GitHub Packages** | You want a version pinned in your package manager. | Configure the scope below and install one package from the table. |
| ⬇️ **GitHub Release archive** | You want a versioned download and its checksum. | Open a component’s release, download its `.tgz`, and run `npm install ./<downloaded-file>.tgz`. |
| 🌐 **Browser ES module** | You are using a static page without a bundler. | Extract the browser module from the release or use the standalone JS download when offered. Load it with a relative `<script type="module">` URL over HTTP. |

The install commands use **GitHub Packages**, not npmjs.com. Set the scope in your project’s `.npmrc` and authenticate via your local or CI environment. Do not commit tokens or put them in browser JavaScript.

```ini
@brajesh31-dev:registry=https://npm.pkg.github.com
```

| Component | Version-pinned command | Release and checksum |
| --- | --- | --- |
| Scroll Card Stack | `npm install @brajesh31-dev/scroll-card-stack@1.0.0` | [v1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/scroll-card-stack-v1.0.0) |
| Aperture Compare | `npm install @brajesh31-dev/aperture-compare@1.0.0` | [v1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/aperture-compare-v1.0.0) |
| Print Fan | `npm install @brajesh31-dev/print-fan@1.0.0` | [v1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/print-fan-v1.0.0) |
| Proof Loupe | `npm install @brajesh31-dev/proof-loupe@1.0.0` | [v1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/proof-loupe-v1.0.0) |
| Crop Frame | `npm install @brajesh31-dev/crop-frame@1.0.0` | [v1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/crop-frame-v1.0.0) |
| Contact Sheet Sorter | `npm install @brajesh31-dev/contact-sheet-sorter@1.0.0` | [v1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/contact-sheet-sorter-v1.0.0) |
| Plate Alignment Grid | `npm install @brajesh31-dev/plate-alignment-grid@1.0.0` | [v1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/plate-alignment-grid-v1.0.0) |
| Folio Markup Pins | `npm install @brajesh31-dev/folio-markup-pins@1.0.0` | [v1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/folio-markup-pins-v1.0.0) |
| Booklet Imposition | `npm install @brajesh31-dev/booklet-imposition@1.0.0` | [v1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/booklet-imposition-v1.0.0) |
| Caption Fit Gauge | `npm install @brajesh31-dev/caption-fit-gauge@1.0.0` | [v1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/caption-fit-gauge-v1.0.0) |

### Example: compare two print proofs

Import the package once in your browser entry module to register the custom element:

```js
import '@brajesh31-dev/aperture-compare';
```

Then supply two proofs with the same crop and aspect ratio. The `value` attribute sets the starting position of the divider.

```html
<fd-aperture-compare label="Compare two print proofs" value="50">
  <img slot="before" src="./proof-warm.jpg" alt="Proof with warmer shadows">
  <img slot="after" src="./proof-neutral.jpg" alt="Proof with neutral shadows">
</fd-aperture-compare>
```

This component reveals existing images; it does not color-correct, crop, or upload them. For package-specific attributes and events, follow the component guides above.

## Interaction and accessibility

| Control | Alternative to a pointer gesture |
| --- | --- |
| Scroll Card Stack | Scroll natively or use the demo's focusable card-jump buttons. |
| Aperture Compare | Focus the range and use the arrow keys. Home and End reveal opposite ends. |
| Print Fan | Use the navigation buttons or press Left, Right, Home, or End on the focused control. |
| Proof Loupe | Use arrow keys to move the lens; Enter or Space toggles the pin and Escape cancels or unpins. |
| Crop Frame | Tab to the move or resize handle and use arrow keys; add Shift for larger steps. |
| Contact Sheet Sorter | Use Earlier/Later buttons, Left/Right on a focused print, or Home/End to move to either end. |
| Plate Alignment Grid | Use directional or rotation buttons, arrows for fine movement, or Alt + Left/Right for rotation. Escape cancels a drag. |

Motion explains where the state is going; it does not replace a usable control. With reduced motion enabled, the controls preserve functionality while limiting nonessential transitions. Check the [accessibility guide](docs/ACCESSIBILITY.md) for component-specific details, including how a cancelled gesture behaves and where touch scrolling can begin.

Supply useful alternative text and descriptive labels for the states people need to distinguish. Do not rely on ink color alone to explain a comparison. Test with your own images and avoid nesting interactive links inside a print meant to be grabbed.

## Develop and verify

Use the Node version in [`.node-version`](.node-version).

```sh
npm ci
npm test
npx playwright install chromium
npm run test:browser
npm run build
```

| Check | Why it matters |
| --- | --- |
| Unit checks | Protect component logic independently from browser animation. |
| Browser checks | Exercise actual pointer, keyboard, touch, and reduced-motion behavior where applicable. See the [complete test matrix](docs/TESTING.md) for per-component commands. |
| Gallery build and deployed revision | Verify that working demos, distinct artwork, and versioned download links arrive together. |
| Release checks | Match the artifact and integrity record to the tested source, then verify installation in isolation. Follow the [release guide](docs/RELEASE.md). |

Local results are not a substitute for the matching hosted checks. Read [CONTRIBUTING](CONTRIBUTING.md) before making changes and keep each commit to one meaningful file.

## Use the repository template

| Want to… | Start here |
| --- | --- |
| Build on the current repository | [Use this template on GitHub](https://github.com/brajesh31-dev/foliodepth-ui/generate). |
| Download the verified ten-component starter | [Template v1.1.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/template-v1.1.0) includes the full gallery, build instructions, tests, and checksum. |
| Reproduce the earlier starter snapshot | Download [template-v1.0.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/template-v1.0.0). The tagged snapshot does not track later gallery additions. |
| Rename and deploy your copy | Follow the [template setup guide](TEMPLATE.md) for ownership, package scope, and Pages configuration. |

The repository template, live gallery, and individually versioned packages are separate outputs. Use your own package scope when publishing from a copy.

## Documentation and support

| Need | Start here |
| --- | --- |
| Understand rendering, gestures, and distribution | [Architecture](docs/ARCHITECTURE.md) |
| Verify alternate inputs and motion behavior | [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md) |
| Check tested browser and input combinations | [Browser support](docs/BROWSER_SUPPORT.md) |
| Measure cold loading and interaction cost | [Performance](docs/PERFORMANCE.md) |
| Understand browser data handling | [Privacy](docs/PRIVACY.md) |
| Produce and verify distinctive gallery artwork | [Asset pipeline](docs/ASSET_PIPELINE.md) |
| See earlier independent package releases | [Changelog](CHANGELOG.md) |
| Prepare or verify a release | [Release verification](docs/RELEASE.md) · [Maintainers](MAINTAINERS.md) |
| Contribute a change | [Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) |
| Ask a question or share a project | [Support](SUPPORT.md) · [Discussions](https://github.com/brajesh31-dev/foliodepth-ui/discussions) |
| Report a demo or API problem | [Issue forms](https://github.com/brajesh31-dev/foliodepth-ui/issues/new/choose) |
| Privately report a security issue | [Security policy](SECURITY.md) |

A useful bug report names the component and version, browser, viewport, input method, reduced-motion setting, and the shortest reproducible sequence. For a package installation issue, include the registry domain but redact all credentials.

## License and artwork

Original FolioDepth code is distributed under the [MIT License](LICENSE). The gallery uses distinct first-party demo artwork for each control. Component archives contain runtime code, type declarations, and their own documentation, not the gallery plates.

[**FolioDepth UI**](https://github.com/brajesh31-dev/foliodepth-ui) · Built by [Brajesh Kumar](https://github.com/brajesh31-dev) (`brajesh31` / `brajesh31-dev`)
