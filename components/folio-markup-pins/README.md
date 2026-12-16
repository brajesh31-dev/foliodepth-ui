# Folio Markup Pins

Attach labeled review notes to a proof instead of flattening their marks into the artwork. The same coordinates survive a change in display size, and your app decides whether to store, share, or discard the note list.

## Contents

- [Try the demo](#try-the-demo)
- [Integrate](#integrate)
- [Use with mouse, touch, or keyboard](#use-with-mouse-touch-or-keyboard)
- [Persist committed markup](#persist-committed-markup)
- [Rendering and security boundaries](#rendering-and-security-boundaries)

## Try the demo

Review [Spiral Study XI](https://brajesh31-dev.github.io/foliodepth-ui/components/folio-markup-pins/demo.html). The second proof carries three sample annotations. Drag the outside-hatch note to a different line, or choose its list entry and use arrow keys. Open the committed record to see the updated coordinates.

## Integrate

Use the [standalone module](https://brajesh31-dev.github.io/foliodepth-ui/components/folio-markup-pins/index.js) with one slotted image. Set the image's intrinsic dimensions to avoid layout shifts, and supply alternative text for meaningful image content.

```html
<script type="module" src="./folio-markup-pins.js"></script>
<fd-folio-markup-pins id="review">
  <img src="./ink-proof.jpg" width="540" height="720" alt="Second impression of a copper spiral on vellum">
</fd-folio-markup-pins>
```

```js
const review = document.querySelector('#review');
review.notes = [{ id: 'outer-ink', x: 0.29, y: 0.56, label: 'Lighten the outside hatch' }];
review.addEventListener('foliomarkupchange', ({ detail }) => {
  saveNotesToReviewDraft(detail.notes);
});
```

## Use with mouse, touch, or keyboard

| Intent | Mouse or touch | Keyboard or native controls |
| --- | --- | --- |
| Add | Tap an open region. | Focus the proof and activate it, or submit **Add at center**. |
| Choose | Tap a pin or its note row. | Tab to a mark or activate a row to focus the matching mark. |
| Reposition | Drag the marked circle, then release. | Arrow keys move by 1% of the related dimension; Shift + arrow moves by 5%. |
| Abort a move | Cancel the captured pointer. | Press Escape before release. |
| Rename or remove | Select a note, edit **Selected note label** when needed, then use its action. | Choose the same native **Rename** or **Remove** button. |

Enter a draft in **Note label** before placing it; placement consumes the draft so the next mark does not inherit it. The edit field changes only the selected note. A tapped point is committed as soon as it creates a note. A dragged mark visually previews its new position and updates the saved state only on release. Reduced motion removes the brief placement transition, but not the placement or feedback. Start page scrolling outside marker buttons on touch devices.

## Persist committed markup

Each note has a stable string `id`, an `x` and `y` clamped from 0 to 1, and a plain-text label of up to 120 characters. The origin is the upper-left corner of the proof. Supply unique IDs when restoring notes. Repeated IDs are ignored after the first. The value returned by `notes` is a copy. Assigning the property does not emit a user event.

The bubbling and composed `foliomarkupchange` event includes `action` (`add`, `move`, `rename`, or `remove`), the affected `id`, `source`, and the complete committed `notes` snapshot. Read `selectedId` to identify the active note, or `null` when no note is selected. An unchanged move, canceled preview, and selection alone do not emit a change.

## Rendering and security boundaries

Labels are inserted as text. The component does not upload the image, save to storage, accept HTML labels, or create a network service. Attempting to move a note does not mutate the source file. A consumer that saves notes should still apply its own permissions, validation, and retention policy. Use another editing surface for thousands of markers or image-coordinate transforms.
