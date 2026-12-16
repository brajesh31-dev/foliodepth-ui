# Accessibility guide

The collection uses real links, buttons, inputs, and normal document scroll. The demos are examples, not a certification of every page or integration. What users can do still depends on the content and styling supplied by the site that embeds the control.

## Contents

- [Interaction equivalents](#interaction-equivalents)
- [Content and styling](#content-and-styling)
- [Verification procedure](#verification-procedure)
- [Known boundaries](#known-boundaries)

## Interaction equivalents

| Component | Pointer or touch | Keyboard and low-motion path |
| --- | --- | --- |
| Scroll Card Stack | Native page scrolling steps through the editorial cards. | Optional native jump buttons, ordinary document navigation, and a static responsive grid under reduced motion. |
| Aperture Compare | Move the divider across aligned images. | A native range responds to arrows, Home and End. Reduced motion removes the release accent. |
| Print Fan | Drag or tap a print; a short drag returns to the previous selection. | Previous and Next buttons plus Left, Right, Home and End from the frame. |
| Proof Loupe | Hover to preview; tap or release to pin a detail. | Arrows move the sample point, Shift increases the step, Enter toggles the pin, and Escape cancels or unpins. Zoom also uses a native select. |
| Crop Frame | Drag inside the rectangle to move it, or use its corner handle to resize it. | Real buttons focus the move and resize targets separately. Arrows adjust the selection, and the preset and reset controls are native. |
| Contact Sheet Sorter | Grab a print and drop it into a new position; cancel an interrupted drag without committing. | Earlier and Later buttons, Left/Right on the focused print, or Home/End. Focus follows the moved print. Reduced motion keeps the drag preview upright. |
| Plate Alignment Grid | Drag the overlay to preview its position and release to commit. Opacity can be adjusted independently. | Direction and rotation buttons, arrows on the focused plate, Alt + Left/Right to rotate, and Escape to cancel. Reduced motion removes the brief confirmation accent. |
| Folio Markup Pins | Tap the proof or drag an existing pin; an interrupted drag leaves the committed position intact. | Activate the focused proof or use Add at center, select marks through their buttons or note rows, move them with arrows, and press Escape to cancel an active move. Reduced motion suppresses the placement transition. |
| Booklet Imposition | Use navigation buttons or deliberately swipe horizontally to turn; short or canceled gestures leave the opening unchanged. | Reader/Printer mode buttons, Previous/Next, arrows and Home/End on the focused viewer, and Space or Enter to flip a flat sheet. Reduced motion removes the brief fold or turn without hiding either mode. |
| Caption Fit Gauge | Drag the width handle or edit via native fields. The gauge explains the line count and budget in text, not just color. | Focus the width slider or resize handle for arrow adjustments, use the labeled caption and budget inputs, and press Escape to cancel an active drag. Reduced motion keeps the same wrapping and final width. |

Committed coordinates or selections can be exposed to assistive technology. Temporary motion should not produce announcements on every pointer move. Where the control can cover most of a touchscreen, leave enough page margin for a gesture that should scroll the page instead of editing the art.

## Content and styling

Describe the informative parts of an image in its alternative text. If understanding a comparison requires knowing why it changed, label both states, not only their appearance. Do not replace a meaningful focus outline with a subtle glow or a color change alone. Avoid making tiny visual targets the only way to change the state. Keep help near the control or associated with its focusable elements.

The demo tokens can be adapted for a new palette. Check the final contrast using your actual artwork: gold on dark paper may be visible in one part of a composition and hard to see over a pale image. Test with the color themes and content that will ship, not empty slots. In forced colors, confirm the keyboard focus indicator and main active target remain recognizable.

## Verification procedure

1. Load the standalone demo, then the gallery entry point. Work through both using a keyboard only. Confirm focus is visible throughout and Tab can leave the component.
2. Complete the task with touch. Test a deliberately aborted gesture and ordinary vertical scrolling nearby. Recheck at a narrow viewport with wrapping enabled.
3. Enable reduced motion. Verify that toggles, pins, committed bounds, selection and events still work. Compare the state, not the animation.
4. Use a screen reader at normal verbosity. Confirm meaningful labels and announcement timing without relying on a visible caption or pointer position.
5. Check the embedded component in its final page with forced colors, enlarged text and browser zoom. Track assistive-technology and browser combinations actually tested rather than marking all combinations as passed.

## Known boundaries

Automated Chromium tests cover representative keyboard and pointer flows, narrow screens, and several reduced-motion behaviors. They do not replace manual screen-reader and cross-browser testing. See [Browser and input support](BROWSER_SUPPORT.md) for the current evidence and review procedure. Keyboard shortcuts are intended for an explicitly focused control, not page-wide interception. The Crop Frame and Proof Loupe report normalized image geometry; consumer applications must provide equally accessible paths for any save, upload, or export action they add.
