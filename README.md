# Meridius AI

[meridius.shop](https://meridius.shop/) is the website for Meridius AI, an AI automation agency for contractors. It includes the scroll-controlled device, five automation examples, a sample phone call and transcript, eight website concepts, pricing, FAQs and a discovery call form.

## Local use

Use Node.js 22 or newer. Start in `studio/` for development. Run `npm ci` and `npm run dev`. The app needs HTTP to fetch its animation frames. Opening the HTML file directly from disk will not load the interactive version.

Run `npm run build` to create the static site in `studio/dist`, then `npm run preview` to serve it locally. No API keys are needed. The site has no third-party model calls or analytics.

## Publishing

The root `dist/` is the deployable static site. From the repository root, run `cd studio && npm ci && npm run build && cp -R dist/. ../dist/`. Copying the output into the existing directory preserves the sample sites, privacy page and earlier links. Commit the source and the refreshed root `dist/` together. Vercel uses `vercel.json` at the repository root.

## Content and external links

- The form uses the current FormSubmit endpoint for meridiusai.agency@gmail.com. It requests a callback. It does not reserve a calendar slot. A live submission goes to a third party for verification.
- Website pricing follows the existing Meridius offer of USD 999, then USD 89 per month starting in month two. AI work requires a quote.
- The eight examples are fictional website concepts. The original `/samples/` and `/privacy/` routes are retained in the published directory.
- The audio is a scripted illustration using offline Kokoro synthetic voices. No call was made. The demo is not a live AI phone service.

## Visuals

The renderer in tools/device.cpp projects rounded metal shells, a glass wafer, finned processor and circuit board in an orthographic camera. The frame bundles are already included. To regenerate on Linux, run `sh tools/render.sh` with g++, libwebp.so.7 and Python 3 available. The opening uses a real-time, rightward turn around the vertical diagonal between the two opposite rounded tips. The texture in `public/metal-0.webp` is included. The initial scroll brings the housing into the original camera view. The desktop and mobile expansion frames and the final reassembly are unchanged. Run `node tools/test-card.mjs` from `studio/` to check pivot positions, direction and alignment. The phone sequence separates the pieces further so callouts can sit in one column. Each .bin file holds consecutive WebP frames prefixed with their unsigned 32-bit little-endian length. The browser decodes a small working set. The pre-rendered background is AI-generated. The wordmark and website previews come from Meridius.

The work gallery pulls each selected homepage from its own production Vercel domain and displays a scaled, sandboxed preview. Both links open that deployment. Local screenshots cover initial loading, offline previews and data-saving mode. An image is decoded before its title, description, counter and links update in one operation. Rapid navigation invalidates earlier image requests.

DM Sans and Phosphor license files are included. The supplied Phosphor web fonts contain the icons used here. To change the subset, update tools/icons.py and run it with fonttools installed. Keyboard users can tab to skip the opening animation. Reduced motion and data-saving preferences start in still-frame mode.
