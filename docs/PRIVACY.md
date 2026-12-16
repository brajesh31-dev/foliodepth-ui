# Privacy and data boundaries

FolioDepth browser components are local UI primitives. The library does not operate a backend for inspecting, comparing, cropping, or arranging images.

## Contents

- [What the library handles](#what-the-library-handles)
- [What the host page controls](#what-the-host-page-controls)
- [Using the public gallery](#using-the-public-gallery)
- [Privacy checklist for integrations](#privacy-checklist-for-integrations)

## What the library handles

Move, zoom, and crop controls store state in their custom-element instances. They may expose a numeric position, crop rectangle, selected index, or similar result to the embedding application through properties and DOM events. They do not send those values to a service, set cookies, or persist them in local or session storage. Changing a crop rectangle does not change or upload the source image.

A user may choose to copy an install command from the gallery. The gallery uses the browser clipboard for that action or selects the command if clipboard access is unavailable. It does not read clipboard contents or send them anywhere.

## What the host page controls

The application embedding a component decides which URLs to load and whether to persist or submit results. A browser may fetch an image from the provided URL, including when the loupe displays a magnified copy of that image. This is a normal browser image request, not a library upload. Avoid remotely hosted images if a private integration must not make third-party requests. Use your own security and consent policy if you add analytics, persistence, upload, exports, or account systems.

The library does not make a host page automatically private. A DOM event can be observed by application code on that page. Keep secrets and personal identifiers out of component attributes, image URLs and example fixtures, and keep shared demos free of nonconsensual personal material.

## Using the public gallery

GitHub hosts the gallery and handles normal hosting requests under its own terms. GitHub Releases and GitHub Packages are separate services from the demo page. The gallery has no project-provided analytics scripts, account forms, or advertising trackers. Links leaving the gallery are subject to the destination’s own handling.

## Privacy checklist for integrations

- Use sanitized images or authorized local assets for examples and testing.
- Decide explicitly which event payloads, if any, your application records.
- Do not assume an image URL or a DOM event is a safe place for credentials.
- Inspect outgoing requests after integrating the component in your real application, including during fallback and error states.
- Redact tokens, user images, and private URLs from any public issue or reproduction.
