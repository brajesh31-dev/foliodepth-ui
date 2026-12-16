# Start with the FolioDepth template

On [the FolioDepth repository](https://github.com/brajesh31-dev/foliodepth-ui),
choose **Use this template → Create a new repository**. This copies the
working tree, not the package registry or the original Git history. Use the
tagged template archive when you need a reproducible snapshot instead of
the current default branch. Nothing in a new copy publishes automatically.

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

## Community and search setup for a fork or template copy

Enable GitHub Discussions for your repository if you intend to answer installation questions or collect usage feedback. Publish one project-specific welcome announcement, link the working gallery and issue forms, and verify its public URL. Keep private vulnerability reports out of public discussion categories.

Update the repository description, website and topics to describe the actual project; use your own author handle rather than inheriting FolioDepth's. In the HTML pages, replace the original canonical URLs, social metadata, visible author credit and JSON-LD identity. Update `sitemap.xml` with the new public base and only the HTML routes you actually serve. Run the site build, then check that the published sitemap, canonical URLs and preview images all resolve on the new public domain. Never leave the example sitemap pointing to FolioDepth after deploying an independently branded site.
