# Meridius AI

[meridius.shop](https://meridius.shop/) is the website for Meridius AI, an AI automation agency for contractors. It includes the scroll-controlled device, five automation examples, a sample phone call and transcript, eight website concepts, pricing, FAQs and a discovery call form.

## Local use

Use Node.js 22 or newer. Start in `studio/` for development. Run `npm ci` and `npm run dev`. The app needs HTTP to load the bundled assets. Opening the HTML file directly from disk will not load the interactive version.

Run `npm run build` to create the static site in `studio/dist`, then `npm run preview` to serve it locally. No API keys are needed. The site has no third-party model calls or analytics.

## Publishing

The root `dist/` is the deployable static site. From the repository root, run `cd studio && npm ci && npm run build && cp -R dist/. ../dist/`. Copying the output into the existing directory preserves the sample sites, privacy page and earlier links. Commit the source and the refreshed root `dist/` together. Vercel uses `vercel.json` at the repository root.

## Content and external links

- The form uses the current FormSubmit endpoint for meridiusai.agency@gmail.com. It requests a callback. It does not reserve a calendar slot. A live submission goes to a third party for verification.
- Website pricing follows the existing Meridius offer of USD 999, then USD 89 per month starting in month two. AI work requires a quote.
- The eight examples are fictional website concepts. The original `/samples/` and `/privacy/` routes are retained in the published directory.
- The audio is a scripted illustration using offline Kokoro synthetic voices. No call was made. The demo is not a live AI phone service.

## Visuals

The hero uses one canvas renderer for the spin, opening and reassembly. The fixed line through opposite tips leans 23.5° to the right. A full turn takes 12 seconds. On scroll, the camera aligns to the original service view, then the five layers separate continuously. The camera and spacing formulas come from `studio/tools/device.cpp`. Portrait phones use wider spacing between layers for a single column of callouts.

The renderer uses the three local metal textures in `studio/public/`. The old frame bundles are no longer requested. They remain available to older cached builds. Static WebP files cover loading and failures. To regenerate the textures, run `g++ -O3 -ffast-math -fopenmp tools/materials.cpp -l:libwebp.so.7 -o /tmp/meridius-materials && /tmp/meridius-materials` from `studio/` on Linux. The background is AI-generated. The wordmark and website previews come from Meridius.

Run `node tools/test-card.mjs` from `studio/` to check the tilt, fixed tips, spin direction, continuity at the opening, camera and framing on desktop and mobile.

The work gallery pulls each selected homepage from its own production Vercel domain and displays a scaled, sandboxed preview. Both links open that deployment. Local screenshots cover initial loading, offline previews and data-saving mode. An image is decoded before its title, description, counter and links update in one operation. Rapid navigation invalidates earlier image requests.

DM Sans and Phosphor license files are included. The supplied Phosphor web fonts contain the icons used here. To change the subset, update tools/icons.py and run it with fonttools installed. Keyboard users can tab to skip the opening animation. Reduced motion and data-saving preferences start in still-frame mode.
