# Start with the FolioDepth template

On [the FolioDepth repository](https://github.com/brajesh31-dev/foliodepth-ui),
choose **Use this template → Create a new repository**. This copies the
working tree, not the package registry or the original Git history. Use the
tagged template archive when you need a reproducible snapshot instead of
the current default branch. Nothing in a new copy publishes automatically.

## Contents

- [First local run](#first-local-run)
- [Make the copy yours](#make-the-copy-yours)
- [Add a component](#add-a-component)
- [Verify a starter archive](#verify-a-starter-archive)
- [Community and search setup for a fork or template copy](#community-and-search-setup-for-a-fork-or-template-copy)

## First local run

1. Open the new checkout and run `npm ci --ignore-scripts` on Node 22 or newer.
2. Run `node scripts/serve.mjs`. Open the printed loopback address and pick a
   component from the gallery.
3. Run `npm test`. For the Chromium suites, first install Playwright's
   locked Chromium with `npx --no-install playwright install chromium`.
   Then run `npm run test:browser` and `node scripts/companions-browser.mjs`.
4. Run `npm run build` for a static `dist/`. Your new repository must
   configure Pages separately before deploying the site.

## Make the copy yours

Keep copyright and license notices for the original assets and component
code you redistribute. Change the repository metadata and README links to
your new repository. If you publish a modified component, set your own
available package scope, repository URL and version in its own
`package.json`. Do not try to publish to the original maintainer's package
scope from a template copy.

The upstream release jobs target the original repository and GitHub
Packages. In a new copy, leave them guarded until you configure your own
owner, registry, Pages origin, and release checks. Never place personal
access tokens in source. Ordinary local use and the Pages build do not
require registry credentials.

## Add a component

Keep its module, declared types, tests, docs and version in an independent
folder under `components/`. Add it to the gallery, not to another repo.
Use one version tag and one package artifact per control. The template
snapshot is versioned separately from individual component packages.

## Verify a starter archive

The [verified ten-component starter v1.1.0](https://github.com/brajesh31-dev/foliodepth-ui/releases/tag/template-v1.1.0) includes a ZIP and SHA-256 checksum.

The [GitHub Releases page](https://github.com/brajesh31-dev/foliodepth-ui/releases) distinguishes starter ZIPs from independent component tarballs. A starter starts with the full gallery, while a component archive is meant to be installed into an existing project. The older template tag remains available if you need exactly the original starter.

1. Download the starter ZIP and its `SHA256SUMS.txt` from the same tagged release. Verify the checksum from that directory with `sha256sum -c SHA256SUMS.txt` or compare the published hex digest with your operating system’s SHA-256 tool.
2. Extract the ZIP into an empty directory. It should contain source, docs, workflows and demo assets, but not `node_modules`, a generated site, credentials, or Git history.
3. In the extracted root, run `npm ci --ignore-scripts`, `npm test`, and `npm run build`. Open the resulting static gallery over HTTP. Use the [testing guide](docs/TESTING.md) for the complete browser checks.
4. For a maintainer check against an existing archive, run `zipinfo -1 foliodepth-ui-template-<version>.zip > template-paths.txt`, then `node scripts/template-manifest.mjs template-paths.txt` from the corresponding source checkout. This verifies expected paths and gallery coverage; it does not replace the checksum or runtime checks.

## Community and search setup for a fork or template copy

Enable GitHub Discussions for your repository if you intend to answer installation questions or collect usage feedback. Publish one project-specific welcome announcement, link the working gallery and issue forms, and verify its public URL. Keep private vulnerability reports out of public discussion categories.

Update the repository description, website and topics to describe the actual project; use your own author handle rather than inheriting FolioDepth's. In the HTML pages, replace the original canonical URLs, social metadata, visible author credit and JSON-LD identity. Update `sitemap.xml` with the new public base and only the HTML routes you actually serve. Run the site build, then check that the published sitemap, canonical URLs and preview images all resolve on the new public domain. Never leave the example sitemap pointing to FolioDepth after deploying an independently branded site.
