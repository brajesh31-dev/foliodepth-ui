# FolioDepth UI

**Browser-native controls for portfolios, print proofs, and visual archives.** Scroll through a collection, compare two exposures, or thumb through a deck of prints without taking people out of the page.

[Try the gallery](https://brajesh31-dev.github.io/foliodepth-ui/) · [Use this template](https://github.com/brajesh31-dev/foliodepth-ui/generate) · [Download a versioned snapshot](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/template-v1.0.0)

![An olive-glazed vessel from the original FolioDepth workshop studies](components/scroll-card-stack/demo-assets/vessel.jpg)

## Contents

- [Choose a component](#choose-a-component)
- [Install and integrate](#install-and-integrate)
- [Design and accessibility](#design-and-accessibility)
- [Develop and verify](#develop-and-verify)
- [Use the repository template](#use-the-repository-template)
- [Documentation and support](#documentation-and-support)
- [License and provenance](#license-and-provenance)

## Choose a component

| Component | Use it when | Preview |
| --- | --- | --- |
| [Scroll Card Stack](components/scroll-card-stack/README.md) | You want a reading sequence where the next article rises into a stack as the reader scrolls. | [Scroll the field collection](https://brajesh31-dev.github.io/foliodepth-ui/components/scroll-card-stack/demo.html) |
| [Aperture Compare](components/aperture-compare/README.md) | Two registered images need to be compared on the same surface instead of side by side. | [Drag across the vessel proof](https://brajesh31-dev.github.io/foliodepth-ui/components/aperture-compare/demo.html) |
| [Print Fan](components/print-fan/README.md) | A small deck of prints needs direct selection and room for each image to read. | [Grab and turn the contact prints](https://brajesh31-dev.github.io/foliodepth-ui/components/print-fan/demo.html) |

These are separate controls, not interchangeable gallery skins. Use a simple list where people need to scan many items, a regular side-by-side layout where the images have different proportions, and a plain bookend-free reading layout when motion does not serve the story.
| [Proof Loupe](components/proof-loupe/README.md) | A fixed detail needs closer inspection without taking over the entire page. | [Inspect the workshop print](https://brajesh31-dev.github.io/foliodepth-ui/components/proof-loupe/demo.html) |
| [Crop Frame](components/crop-frame/README.md) | An image needs a precise editorial crop without editing its pixels. | [Compose the final binding shot](https://brajesh31-dev.github.io/foliodepth-ui/components/crop-frame/demo.html) |
| [Contact Sheet Sorter](components/contact-sheet-sorter/README.md) | A photographer needs to rearrange a small sequence without dragging being the only option. | [Try the editing table](https://brajesh31-dev.github.io/foliodepth-ui/components/contact-sheet-sorter/demo.html) |

## Install and integrate

Each [gallery card](https://brajesh31-dev.github.io/foliodepth-ui/) shows its install command and download options. Choose a single component and import it once. Packages are published to [GitHub Packages](https://github.com/brajesh31-dev/foliodepth-ui/packages); no public npmjs.com publication is assumed. Configure your own scoped registry and GitHub credentials according to your organization's policy. Do not put a token in committed files or client JavaScript.

```ini
@brajesh31-dev:registry=https://npm.pkg.github.com
```

```sh
npm install @brajesh31-dev/aperture-compare@1.0.0
```

```js
import '@brajesh31-dev/aperture-compare';
```

```html
<fd-aperture-compare label="Compare the two print proofs" value="50">
  <img slot="before" src="./proof-warm.jpg" alt="The proof with warmer shadows">
  <img slot="after" src="./proof-neutral.jpg" alt="The proof with neutral shadows">
</fd-aperture-compare>
```

Give both source images the same crop and aspect ratio. The component reveals an existing image; it does not color-correct, crop or upload images. If you are not using a bundler, download the versioned component from its GitHub Release and load its browser module with a relative `<script type="module">` URL. Serve your page over HTTP rather than opening it directly as a file.

## Design and accessibility

FolioDepth borrows from a print desk: paper and ink establish hierarchy, photographs anchor the composition, and the thing you touch is the thing that moves. A dragging gesture previews a choice rather than silently committing it. Scroll remains native. Where keyboard equivalents exist, they must reach the same meaningful states as pointer input; the individual guides list the supported controls. Reduced motion does not remove functionality.

Use informative alternative text for meaningful images, and test with real content rather than only the demo. Keep critical labels outside imagery. If a proof requires color differences to be understood, give the two states descriptive labels instead of relying on the tint alone. Do not tuck interactive links inside a print that is itself intended to be grabbed.

See [architecture and interaction contracts](docs/ARCHITECTURE.md) for state boundaries, input flow, and the criteria for a new component.

## Develop and verify

```sh
npm ci
npm test
npx playwright install chromium
npm run test:browser
npm run build
```

Use the supported Node version in [`.node-version`](.node-version). Open the running gallery and test its component routes, not just unit helpers. When changing a gesture, check pointer cancellation, focus, keyboard endpoints, touch scrolling, and reduced motion. When preparing a release, verify exact build provenance, the package's contents, the deployed revision, and a clean installation before reporting it as live.

Local tests are not a substitute for the corresponding hosted checks. Read [CONTRIBUTING](CONTRIBUTING.md) before proposing a change, and keep each commit to one meaningful file.

## Use the repository template

Use GitHub's template feature to start a fresh repository. Use the versioned snapshot if you need a reproducible baseline. The [template guide](TEMPLATE.md) covers renaming the repository and package scope, publishing with your own identity, and linking your own Pages URL. Copying the repository does not give you permission to publish under this project's scope.

## Documentation and support

| Need | Start here |
| --- | --- |
| Understand rendering, gestures and distribution | [Architecture](docs/ARCHITECTURE.md) |
| Set up your own component library | [Template guide](TEMPLATE.md) |
| Verify keyboard, touch, and reduced-motion behavior | [Accessibility guide](docs/ACCESSIBILITY.md) |
| Find the right support or feedback channel | [Support](SUPPORT.md) |
| Reproduce a behavior or installation regression | [Testing guide](docs/TESTING.md) |
| Review browser data handling | [Privacy guide](docs/PRIVACY.md) |
| Check release and transfer responsibilities | [Release verification](docs/RELEASE.md) · [Maintainers](MAINTAINERS.md) |
| Understand community expectations | [Code of conduct](CODE_OF_CONDUCT.md) |
| Modify a component or propose a change | [Contributing](CONTRIBUTING.md) |
| Ask a question or share a project | [GitHub Discussions](https://github.com/brajesh31-dev/foliodepth-ui/discussions) |
| Report a demo or API issue | [GitHub issue forms](https://github.com/brajesh31-dev/foliodepth-ui/issues/new/choose) |
| Privately report a security issue | [Security policy](SECURITY.md) |

For a behavior report, include the component version, browser, device or viewport width, input method, reduced-motion setting, and shortest reproduction. For an install problem, include the package version and registry domain, but redact tokens and credentials.

## License and provenance

Original FolioDepth code is distributed under the [MIT License](LICENSE). The gallery uses first-party demonstration artwork; package archives contain the runtime, types, and component-specific documentation.
