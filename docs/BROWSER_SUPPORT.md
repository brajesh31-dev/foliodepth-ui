# Browser and input support

FolioDepth ships browser-native Web Components and plain HTML demos. The automated browser evidence in this repository is for Chromium. This is not a promise about untested browser versions, mobile hardware, screen readers, or every way to embed a component.

## Contents

- [Current evidence](#current-evidence)
- [Integration prerequisites](#integration-prerequisites)
- [Reduced motion changes the presentation](#reduced-motion-changes-the-presentation)
- [Run a browser review](#run-a-browser-review)
- [Report a compatibility issue](#report-a-compatibility-issue)

## Current evidence

The suites in the [testing guide](TESTING.md) launch Chromium with Playwright. The matrix describes what those suites exercise, not what every input can do in every browser. Check the matched workflow result when claiming a specific release passed.

| Surface | Chromium desktop | Chromium narrow or emulated touch |
| --- | --- | --- |
| Scroll Card Stack | Wheel, ordered and reverse scroll, keyboard jump | 390 px layout; reduced-motion presentation switches to a readable grid |
| Aperture Compare and Print Fan | Captured movement; keyboard range bounds or selection; disabled/canceled variants where supported | At 390 px, touch compare and fan controls; reduced-motion behavior |
| Proof Loupe and Crop Frame | Mouse positioning, keyboard adjustments, and cancel; pin/zoom and exact-ratio behavior respectively | Narrow touch inspection, positioning, reduced-motion behavior; crop checks also inject a touch drag |
| Contact Sheet Sorter and Plate Alignment Grid | Pointer preview and commits, cancellation, keyboard controls; focus after reorder or rotation/opacity respectively | At 390 px, captured touch drags through Chromium's debugging protocol with reduced motion |
| Folio Markup Pins and Booklet Imposition | Pointer and keyboard interaction, with cancel/commit checks and independently owned demo assets | At 390 px, touch interaction in a reduced-motion context |
| Caption Fit Gauge | Real line wrapping, native budget and caption inputs, drag preview/cancel, keyboard width, and plain-text rendering | At 390 px, native touch range in reduced motion |
| Gallery install controls | Browser-native copy and download behavior are exercised in the narrow suite | 390 px horizontal fit, clipboard with permissions granted, direct JS download path, and setup help |

An emulated touch run can test pointer dispatch and viewport behavior, but it is not an iOS Safari, Android hardware, stylus, or assistive-technology test. A Chromium headless run should not be reported as validation for Firefox, WebKit, Safari, or any particular Chromium-derived retail browser. No cross-engine support floor is claimed here.

## Integration prerequisites

Serve the page over HTTP during local development and HTTPS for production. Do not use a `file:` URL to judge whether module imports work. Use a browser with native ES modules, Custom Elements, and Shadow DOM. Gesture-driven controls use Pointer Events and pointer capture; individual controls also use features such as Resize Observer, Web Animations, and media queries. There is no bundled polyfill, and support for one API does not imply that every demo will behave the same way.

Start from a component's own demo rather than the gallery before debugging an integration. Import the module once, preserve the component's accessible name, and check that image URLs resolve and have the expected dimensions. For composition-sensitive controls, serve the aligned raster or SVG layers at the matching aspect ratio. The packages do not provide the demo artwork. If you embed a control in a scrolling container, test native scroll around the gesture surface rather than applying global touch or overflow overrides.

Clipboard access depends on context and browser permissions. A denied copy action is not evidence that the install command is wrong. Use the visible command, manual copy, or the offered archive/direct download. Only use a package command after confirming its publication channel and version.

## Reduced motion changes the presentation

The Scroll Card Stack can show a readable static grid instead of a pinned movement sequence. In other components, the preference may suppress a brief transition or entry effect while keeping direct manipulation, keyboard access, and the committed result. For example, removing a crop confirmation animation must not change the final rectangle, and reduced movement in an alignment demo must not change the overlay offsets.

Test with emulation both off and on. Recheck visible focus, order, selection announcements, and Escape after switching preferences; a screenshot of the resting state alone cannot prove an accessible interaction. Reduced motion does not imply high contrast, no touch, no animation anywhere, or validation with a screen reader.

## Run a browser review

1. Record the source revision or live revision marker, route, browser name and version, operating system or device, viewport, zoom, input device, and reduced-motion setting.
2. Run the nearest existing [Chromium suite](TESTING.md) as a baseline. Open the same demo manually in the target browser and check the exact pointer or keyboard sequence from the suite. Record broader browser evidence separately instead of extrapolating.
3. Use Tab and Shift+Tab to enter and leave the control. Check visible focus, Enter/Space where appropriate, documented arrow keys, endpoints, and an equivalent action where dragging is optional.
4. Test normal completion and cancellation, including Escape or loss of pointer capture. Verify values or event counts, not just motion. On hardware, test that the surrounding page scrolls as intended and that a tap is not mistaken for a drag.
5. Test the initial layout at a narrow viewport, after resizing or orientation change, and with blocked or delayed demo image loading when relevant. Check light and reduced-motion rendering separately.
6. Verify installation and downloads in a secure context. Record whether clipboard access was granted and how the page behaved when it was denied. If testing an actual package, follow the [separate release checks](RELEASE.md).

A browser claim belongs in this guide only after a named engine and version have passed the relevant tests with reproducible evidence. Keep device or assistive-technology evidence distinct from emulated browser evidence. See [Accessibility](ACCESSIBILITY.md) for the expected interaction patterns.

## Report a compatibility issue

Use the repository's [support routes](../SUPPORT.md). Include the exact control, browser and version, environment, package version or Pages revision, a minimal reproduction, and expected versus actual values. Call out whether the failure occurs only with reduced motion, keyboard, touch, in an embedded region, or after rotation. If an import fails, include the visible response status and content type without providing credentials. Do not describe an entire browser as unsupported when only one route or gesture was tested.
