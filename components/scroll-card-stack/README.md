# Scroll Card Stack

A standalone native Web Component for an editorial stack of cards. As the
section scrolls, the heading stays behind the stage. The incoming card
rises into frame, brightens, and rotates into place. Prior cards stay in
view as smaller, slightly raised layers. Scrolling backward unwinds the
same positions, not a separate animation.

## Try it

Open the [demo](demo.html) over a static server. All four objects in the
demo scenes are original 3D still lifes rendered for this project; the
image files and the Blender source aren't included in the package. The
behavior was independently built after observing the public
[Scroll Card Stack demo](https://scroll-cards.framer.website/), listed on
[Framer Marketplace](https://www.framer.com/marketplace/components/scroll-card-stack/).
No Framer source code, illustration or photograph is used.

## Add the component

After installation from GitHub Packages, import the component once. The
browser registers only the tag below. Or copy index.js into an application
and import it relative to your own page.

```html
<script type="module" src="./index.js"></script>
<fd-scroll-card-stack controls aria-label="Seasonal exhibits">
  <span slot="heading">Field Collection</span>
  <article aria-label="First exhibit">
    <img src="fern.jpg" alt="A pressed woodland fern">
    <h2>Pressed fern</h2><p>The first exhibit.</p>
  </article>
  <article aria-label="Second exhibit">
    <img src="glaze.jpg" alt="An olive-glazed ceramic vessel">
    <h2>Olive glaze</h2><p>The second exhibit.</p>
  </article>
</fd-scroll-card-stack>
```

The component owns position, transforms and opacity. Your content owns its
typography, visual treatment and accessible names. Supply your own useful
card content, optimized image sizes and alt text.

## Attributes

| Attribute | Meaning | Default |
| --- | --- | --- |
| step | Pixels of scroll allotted to each card. | 84% of stage height, bounded |
| travel | Initial rise from below the stack in CSS pixels. | 81% of stage height |
| tilt | Maximum alternating rotation in degrees. | 5 |
| depth | Scale reduction per depth unit. | 0.04 |
| lift | Upward shift of an older card per depth unit. | 16px |
| controls | Show optional jump buttons. | Off |
| static | Render a normal grid with no pinned scroll. | Off |

Styling tokens: `--sstack-width`, `--sstack-radius`, `--sstack-bg`,
`--sstack-text`, `--sstack-card-ratio`, and `--sstack-top` (offset for a
fixed application header). If an ancestor creates its own scroll container,
put the component in the document scroll instead. The current package
does not observe nested scroll containers.

## API

- **cardCount**: number of live slotted elements.
- **activeIndex**: zero-based front card.
- **showCard(index, {behavior})**: scroll a card to its resting spot. Smooth
  behavior is opt-in and follows reduced motion.
- **stackchange**: composed event with `detail.index`,
  `detail.previous` and `detail.total` when the active card changes.
- **getStackPose(index, progress, options)**: pure pose helper for one card;
  exported for testing and custom integrations.

## Interaction and accessibility

The effect follows native scrolling, not a wheel or touch interceptor.
It reverses cleanly on upward scroll. Decorative depth never changes DOM
order. A focusable link inside a card remains a real link; focusing it brings
that card into view. Optional jump buttons work with keyboard and touch.
System reduced motion and the static attribute put every card in an
ordinary responsive reading grid. No interaction depends on sound.

Frames are coalesced while scrolling, not a permanent loop. After leaving
the section, the Intersection Observer avoids unnecessary updates. The
observer and scroll listener are released when the element disconnects.

## License

The independently written component code is MIT; see [LICENSE](LICENSE).
The demo's content and images are first-party examples, outside the npm
archive. Installing the package does not provide a Framer Marketplace asset
or a license to use its creator's work.
