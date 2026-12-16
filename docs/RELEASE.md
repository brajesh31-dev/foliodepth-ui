# Release and verification guide

FolioDepth has a continuously updated gallery, individually versioned component packages, and a separately versioned repository template. A demo can be live before its package is published; do not present the two as the same status.

## Contents

- [Before release](#before-release)
- [Publish a component](#publish-a-component)
- [Publish a template snapshot](#publish-a-template-snapshot)
- [Verify after publication](#verify-after-publication)
- [Recover without replacing an immutable release](#recover-without-replacing-an-immutable-release)

## Before release

1. Resolve actionable issues and review pull requests, including dependency updates, on their merits. Do not close unresolved reports to meet a count. Preserve any unique branch work before cleaning up.
2. Verify the exact candidate on `main`. Confirm the Quality, CodeQL, Secrets and malware, and Gallery Pages Actions runs succeeded for that same commit. Review open security alerts separately. A green runner alone does not justify claiming a clean native alert dashboard.
3. Check the public revision marker against the commit. Load the component demo directly and compare its downloaded module to the tested source. For a new component, keep the gallery download in the standalone state until its versioned registry package is verified.
4. Check the component’s name, version, exported declarations and license. Pack locally and install the archive in a clean fixture. Import that package on its own and verify it registers only the component’s own tag in the browser. Keep demo artwork outside package archives.
5. Verify documentation and sharing metadata: working canonical URLs, descriptive preview images with alternative text, and accurate examples. Check install commands on narrow screens and make sure the gallery works without copying to the clipboard.

## Publish a component

Use the repository’s release workflow from `main` with the intended component and exact verified SHA. Check for an existing release, tag, or active run before dispatching. Do not change the gallery to point to a versioned download URL guessed from a future release.

The workflow publishes to the scoped GitHub Packages registry and attaches the component archive and checksum to the matching GitHub Release. Do not run a publish on npmjs.com. For an installation using the GitHub registry, authenticate through your own environment and keep all credentials out of repository files, screenshots, and browser examples.

## Publish a template snapshot

Use a new template version only when the intended component set and documentation are complete. The template must include sources, setup instructions, operational workflows, and the demos advertised in that version. Extract it into a fresh directory and run the full basic setup; confirm it does not include `.git`, `node_modules`, generated credentials, or private fixtures. Verify that GitHub’s repository template feature still works. A template release does not publish any new npm package. The release workflow checks the manifest for every independent component and runs a clean install, Node tests, and build from an extracted copy before it uploads the archive. The [template setup guide](../TEMPLATE.md#verify-a-starter-archive) describes how to repeat the checks.

## Verify after publication

- Verify that the tag points to the candidate, the expected artifact is downloadable, and the checksum matches actual bytes.
- Compare registry integrity to the release archive, then test the package in isolation where authorized.
- Verify the browser module on tagged distribution channels only if those channels are advertised. Match bytes to the verified source, not only an HTTP 200.
- Replace a pending gallery install option with a version-pinned registry command and the exact archive link. Redeploy and verify the new gallery revision. Keep the standalone browser option where practical.
- Report what is supported and live, what is published and verified, and what remains intentionally unpublished.

## Recover without replacing an immutable release

A workflow failure is not proof that nothing was uploaded. Verify the tag, release assets and registry state before retrying. If an artifact is already published and its contents differ, do not change a historical tag or attach a replacement under the same version. Resolve the issue in source, bump the independent component version, and roll forward after fresh checks. The current gallery may link to the last-good download while a correction is pending.
