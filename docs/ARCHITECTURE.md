# FolioDepth architecture

FolioDepth is a collection of browser-native controls for editorial work: sequencing stories, comparing proofs, and handling contact prints. A shared gallery makes the controls discoverable; it is not a runtime dependency of any installable component.

## Contents

- [System boundaries](#system-boundaries)
- [Runtime flow](#runtime-flow)
- [Interaction contracts](#interaction-contracts)
- [Artwork and presentation](#artwork-and-presentation)
- [Verification and distribution](#verification-and-distribution)
- [Design review for new controls](#design-review-for-new-controls)

## System boundaries

| Layer | Location | Responsibility |
| --- | --- | --- |
| Gallery | `index.html`, `study.css` | Introduce components and link to working examples. |
| Component | `components/<id>/index.js` | Register one element and own its state, DOM, and behavior. |
| Public types | `components/<id>/index.d.ts` | Provide the package's TypeScript surface. |
| Living example | `components/<id>/demo.html` | Demonstrate a real task with sample content over HTTP. |
| Artwork | `art/` and demo assets | Maintain first-party source and sample visuals separately from runtime exports. |
| Distribution | `scripts/stage.mjs`, `.github/workflows/` | Stage the static gallery and verify versioned releases. |

Consumers can import one control without importing the gallery or another control. Preserve this boundary: shared utilities must not cause unrelated custom elements to register, and example content must not become a required network dependency.

## Runtime flow

```mermaid
flowchart LR
  I["Pointer, keyboard, touch, or native scroll"] --> N["Normalize input for this control"]
  N --> S["Update provisional or committed state"]
  S --> V["Render pose and feedback"]
  S --> A["Keep native control semantics in sync"]
  C["Cancel or lose capture"] --> R["Restore committed state"]
  R --> V
  M["Reduced-motion preference"] --> V
```

Provisional state tells the user what will happen if they finish a gesture. Committed state is the value they can rely on. A component may render the two differently, but a canceled interaction must not silently become a selection. Motion communicates that distinction; it is not how the application stores the value.

## Interaction contracts

| Component | Interaction contract | Why |
| --- | --- | --- |
| Scroll Card Stack | Native scroll drives the card poses, which reverse as the user scrolls back. | A reading sequence should not hijack scrolling or hide the editorial content from the document. |
| Aperture Compare | The split follows the captured pointer and stays within the proof. Its native range supplies precision keyboard control. | A proofing control should let the user inspect an exact boundary without having to drag. |
| Print Fan | A captured drag previews the fan. A deliberate throw or a tap on a card chooses a print; a short or canceled pull returns to the prior selection. Native buttons also navigate. | The gesture should feel physical without making gesture recognition a prerequisite for selection. |
| Proof Loupe | A captured movement previews a magnified crop; release pins the exact point and cancellation restores the committed position. | An inspector needs to revisit a detail while retaining the wider print context. |
| Crop Frame | Captured movement translates or resizes a normalized rectangle; cancellation restores the committed rectangle and presets account for image proportions. | The consumer can store a crop without transforming or uploading the source. |

| Contact Sheet Sorter | A captured drag previews a destination, then emits an ordered array of stable IDs on commit. Earlier/later buttons and keyboard moves use the same order update. | Consumers can persist the order without coupling storage to pointer movement or DOM positions. |

| Plate Alignment Grid | Move and rotate a transparent ink layer relative to an unchanged reference; report units in plate-relative percentages and physical degrees. | A two-layer registration needs the adjustment saved without baking it into either image. |

Each contract needs a browser regression test for the committed outcome, not just a screenshot of the pose. Test interruption and cancellation as well as the happy path. Reduced motion keeps the same useful endpoints and removes nonessential movement.

## Artwork and presentation

The visual direction is a print room: distinct paper stocks, dark ink, and workshop still lifes. Use strong type hierarchy to separate captions from controls. Let shadows distinguish surfaces and depth. A divider, focus outline, handle, or card edge must still read without the artwork behind it. Use original assets and retain source and licensing information. Avoid solving unrelated use cases with recolored versions of the same gesture.

Store each control’s demo and preview artwork in its own `demo-assets/` folder. The gallery verifies that the image bytes differ between component cards, not just their filenames. An aligned proof may deliberately reuse one photograph across its own before/after layers to isolate a treatment change. Demo artwork stays out of runtime packages.

## Verification and distribution

Local Node tests exercise the component contracts. Browser checks exercise real inputs against the isolated demo and gallery. Test Chromium with a mobile-sized viewport, keyboard, cancellation, and reduced motion; document any browser or input mode that has not yet been checked. A local pass is not a deployment pass.

The Pages workflow serves a static build with a revision marker. Verify the deployed revision against the release candidate before reporting that a demo is live. Component bundles have independent versions and should be installed from a packed artifact in a clean fixture, then checked against the published registry metadata. The repository template is a separate snapshot; its download must contain source, examples, and setup instructions without carrying a test checkout or credentials.

## Design review for new controls

1. Name the real task in a sentence and identify what would be worse with an ordinary native control alone.
2. Identify the point of contact and show how the visual feedback follows that point.
3. Specify distinct idle, preview, commit, cancellation, and disabled behavior where applicable.
4. Design the keyboard and reduced-motion journeys before finishing the artwork.
5. Check the control in isolation at a narrow width, then confirm it still scans well in the gallery.
6. Verify that the isolated package exports only its intended API and that the demo uses it as documented.
