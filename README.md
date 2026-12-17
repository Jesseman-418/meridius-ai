# Meridius AI

[meridius.shop](https://meridius.shop/) is the website for Meridius AI, an AI automation agency for contractors. It includes the scroll-controlled device, five automation examples, a sample phone call and transcript, eight website concepts, pricing, FAQs and a discovery call form.

## Local use

Use Node.js 22 or newer. Start in `studio/` for development. Run `npm ci` and `npm run dev`. The app loads the graphite and copper textures over HTTP. Opening the HTML file directly from disk will not load the interactive version.

Run `npm run build` to create the static site in `studio/dist`, then `npm run preview` to serve it locally. No API keys are needed. The site has no third-party model calls or analytics.

## Publishing

The root `dist/` is the deployable static site. From the repository root, run `cd studio && npm ci && npm run build && cp -R dist/. ../dist/`. Copying the output into the existing directory preserves the sample sites, privacy page and earlier links. Commit the source and the refreshed root `dist/` together. Vercel uses `vercel.json` at the repository root.

## Content and external links

- The form uses the current FormSubmit endpoint for meridiusai.agency@gmail.com. It requests a callback. It does not reserve a calendar slot. A live submission goes to a third party for verification.
- Website pricing follows the existing Meridius offer of USD 999, then USD 89 per month starting in month two. AI work requires a quote.
- The eight examples are fictional website concepts. The original `/samples/` and `/privacy/` routes are retained in the published directory.
- The audio is a scripted illustration using offline Kokoro synthetic voices. No call was made. The demo is not a live AI phone service.

## Visuals

The device in `studio/solid.js` turns once every 12 seconds around the body diagonal of the housing. Its axis is tilted 23.44° from vertical on screen. A single clock maintains the same tilt, direction and angular velocity throughout the scroll. Only the size and placement of the five parts change. The original orange Meridius mark in `studio/public/favicon.svg` appears on the housing, browser tab, header and footer. The housing, circuit board and copper fins use a shared orthographic projection. The scroll effect uses native scrolling and a damped animation loop in `studio/sequence.js`.

Run `node tools/test-spin.mjs` from `studio/` to verify the fixed axis and signed angular speed over two full turns at four simulated refresh rates. The three WebP textures are included. To regenerate them on Linux, run `sh tools/render.sh` with g++ and libwebp.so.7 available. The pre-rendered background is AI-generated. The wordmark and website previews come from Meridius.

DM Sans and Phosphor license files are included. The supplied Phosphor web fonts contain the icons used here. To change the subset, update tools/icons.py and run it with fonttools installed. Keyboard users can tab to skip the opening animation. Reduced motion and data-saving preferences start in still-frame mode.
