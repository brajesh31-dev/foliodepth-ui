# FolioDepth support

## Contents

- [Where to ask](#where-to-ask)
- [What to include](#what-to-include)
- [Safely verify an install](#safely-verify-an-install)

## Where to ask

| Need | Route |
| --- | --- |
| Getting started or integrating a supported component | [Q&A](https://github.com/brajesh31-dev/foliodepth-ui/discussions/categories/q-a) |
| A new interaction you want the library to support | [Ideas](https://github.com/brajesh31-dev/foliodepth-ui/discussions/categories/ideas) |
| A reproducible fault or accessibility regression | [Issue form](https://github.com/brajesh31-dev/foliodepth-ui/issues/new/choose) |
| A private vulnerability report | [Security guidance](SECURITY.md) |
| Share a portfolio or tool you built with the library | [Show and tell](https://github.com/brajesh31-dev/foliodepth-ui/discussions/categories/show-and-tell) |

Try the [standalone gallery demos](https://brajesh31-dev.github.io/foliodepth-ui/) to distinguish a package problem from an integration problem. Use the simplest affected component rather than the tallest stack or a full private project. This is a maintained open-source project, not a support contract; please don't assume fixed response times.

## What to include

Name the component, release version, browser and operating system. Include viewport size, input method, and reduced-motion setting if any interaction is affected. Describe the initial state, what changed, and the expected result. A minimal public HTML file using non-sensitive assets is usually more helpful than a video of an entire site. If the bug is intermittent, include the smallest sequence that triggers it and whether refreshing clears it.

Do not share access tokens, proprietary source, private screenshots, or identifiable user data. In a registry error report, include the error code and registry domain but redact headers, terminal history, usernames embedded in private paths, and credentials stored in `.npmrc`.

## Safely verify an install

If GitHub Packages registration or authentication is unavailable, use the corresponding versioned release archive. Compare its SHA-256 against `SHA256SUMS.txt` from that release before installing it. Do not install archives reposted by unknown parties. If the same component name remains undefined after import, check that you're serving it over HTTP, the browser loaded the module without errors, and the host is not loading a conflicting custom element definition.
