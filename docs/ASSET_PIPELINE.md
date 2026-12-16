# Artwork and asset pipeline

FolioDepth's artwork should explain what each control does. A print used to demonstrate cropping needs room to reframe; a proof used to demonstrate magnification needs real detail. Component code stays independent of these examples.

## Contents

- [Separate demo and package assets](#separate-demo-and-package-assets)
- [Plan the artwork and palette](#plan-the-artwork-and-palette)
- [Choose a format and fit](#choose-a-format-and-fit)
- [Write alt text and preview metadata](#write-alt-text-and-preview-metadata)
- [Check the build and deployed bytes](#check-the-build-and-deployed-bytes)

## Separate demo and package assets

| Destination | Keep here | Do not assume |
| --- | --- | --- |
| `components/<id>/demo-assets/` | First-party example artwork, gallery images, and social previews that belong to this control | Package consumers receive these files |
| `components/<id>/demo.html` | The complete demo with local asset URLs, captions, and metadata | The user must use this artwork to use the control |
| Component package | JavaScript, TypeScript declarations, README, and license, as listed in its manifest | Demo HTML, image sources, or gallery files ship in an install |
| Pages build | Gallery, individual demos, their assets, and documentation | A successful package publish proves the current Pages deploy |

Keep public paths stable where possible. Add a new file when changing the purpose or dimensions of an existing image, update its consumers, and keep the prior tagged releases intact. Check the exact package contents with `npm pack --dry-run ./components/<id>`; the source repository and the installable package have different boundaries.

## Plan the artwork and palette

Start from the interaction, then set the image brief: composition, object scale, focal point, contrast range, and what the user should notice after manipulating it. Use distinct art for different controls, not the same photo recolored or renamed. A component may reuse its own subject between its demo and preview. Before/after plates or registration layers intentionally share geometry where the interaction depends on alignment.

Use a light theme by default, with a paper or neutral ground, readable text, and an independent palette for each project. Choose as many accents as the design needs; give each color a role rather than following a fixed count. Test labels, focus rings, and state changes against both the UI surface and the brightest and darkest parts of the artwork. Never make color the only cue for a selected, unavailable, or provisional state.

## Choose a format and fit

| Job | Good default | Verify before committing |
| --- | --- | --- |
| Photographic study or continuous-tone texture | Compressed raster | Fine detail survives at the zoom level the demo actually offers; encode once from a good source |
| Registration marks, ink separations, geometric illustration | SVG | The two layers agree on the view box and coordinate origin; transparent layers remain transparent |
| Social preview | Raster with an explicit intrinsic size | Providers can fetch it as an image without JavaScript, and the main subject survives a preview crop |
| Gallery card | An image proportioned for the displayed slot | The visible composition is useful at phone and desktop widths, not only at the source resolution |

Set intrinsic image dimensions to limit layout shift, and use a sensible responsive fit rather than stretching. When a demo needs extra detail for zoom, keep that larger file off the gallery route. Lazy-load lower gallery cards, leave immediately visible artwork eligible for normal loading, and check the mobile network panel for unintended large or duplicate transfers. Look at the control while the image is still loading and while it is unavailable, not just at the finished desktop view.

## Write alt text and preview metadata

Describe the asset's relevant subject without repeating the adjacent title. For example, describe the physical objects in a contact sheet or the fine linework in a proof. When the same crop shows two states, label what differs; when a visual layer is purely decorative, avoid announcing it as another control. Keep the accessible names of the controls independent of the image alt text.

Point the gallery and demo to the intended local assets and use an absolute HTTPS URL for the social card on Pages. Write the social-image description for that exact bitmap, not the old reference. After renaming an asset, inspect the gallery card, the demo, and its social metadata before deleting the old path.

## Check the build and deployed bytes

1. Run `npm run build`. Confirm that each referenced local image is in `dist/components/` at the exact case-sensitive path.
2. Run the relevant browser suite from [Testing](TESTING.md), plus `node scripts/install-cards-browser.mjs`. Verify decoding, sizing, text contrast, focus visibility, and horizontal fit on desktop and at 390 px. Compare the gallery images by content, not by path alone.
3. Confirm the live [Pages revision](https://brajesh31-dev.github.io/foliodepth-ui/revision.txt) matches the commit you intend to verify. Retrieve the deployed files and compare them with the built copies, using a byte comparison or SHA-256. A successful HTTP response can still return the wrong bytes.
4. When art is linked from the README, verify the repository-relative paths there too. If the change belongs to a component release, follow the separate [release checks](RELEASE.md) rather than treating Pages verification as a package check.

For example, run this from the repository root after building the expected revision:

```sh
asset=components/proof-loupe/demo-assets/gallery.jpg
curl --fail --silent --show-error --location \
  "https://brajesh31-dev.github.io/foliodepth-ui/$asset" \
  --output /tmp/foliodepth-proof-loupe-gallery.jpg
cmp "dist/$asset" /tmp/foliodepth-proof-loupe-gallery.jpg
```

If the bytes differ, check the revision and deployment before replacing an asset that already passed local tests.
