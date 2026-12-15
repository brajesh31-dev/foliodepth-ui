# FolioDepth UI

FolioDepth is a growing collection of independently installable UI
components. Each control has its own folder, version, tests and standalone
demo. The gallery lives in one shared repository. We add originals as
first-party components, and rebuild behaviors observed in public references
without using their code or artwork.

## Components

| Component | Pattern | Try it |
| --- | --- | --- |
| [Scroll Card Stack](components/scroll-card-stack/README.md) | Scroll-linked overlapping editorial cards | [Demo](components/scroll-card-stack/demo.html) |

## Layout

- `components/<id>/`: source, TypeScript declarations, version, tests and demo.
- `art/`: first-party demo scene sources, not part of package exports.
- `scripts/`: staging and Browser verification.
- `.github/`: exact-source checks and maintainers' release workflow.

Only one component package is released at a time. The early versions do
not create a separate public repository per component. The package
registry used by the workflow is GitHub Packages; public npmjs.com is
separate and owner-managed.

## Development

Serve the root over HTTP and open the demo. Use browser developer tools to
switch between standard and reduced motion. Wheel, touch scroll and native
buttons should all reach the same artwork and content. The stack never
cancels the user's native scroll. Older cards remain real content;
their transforms only change what they look like.

Run `npm test` for the component pose contract and `npm run test:browser`
for the gallery behavior. Preview the first component on its own before
adding another. Keep new artwork, build dependencies and licenses clear
when contributing. All original component code is under the included
[MIT license](LICENSE).
