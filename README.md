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

The hero uses a single canvas for the spin, opening and reassembly. On supported browsers a worker draws the latest pose on an OffscreenCanvas. Browsers without that API use the same renderer on the main thread. The light trails are drawn once per viewport size. The fixed line through opposite tips leans 23.5° to the right. A full turn takes 12 seconds. On scroll, the camera aligns to the original service view, then the five layers separate continuously. The camera and spacing formulas come from `studio/tools/device.cpp`. Portrait phones use wider spacing between layers for a single column of callouts.

The renderer uses the three local metal textures in `studio/public/`. The old frame bundles are no longer requested. They remain available to older cached builds. Static WebP files cover loading and failures. To regenerate the textures, run `g++ -O3 -ffast-math -fopenmp tools/materials.cpp -l:libwebp.so.7 -o /tmp/meridius-materials && /tmp/meridius-materials` from `studio/` on Linux. The background is AI-generated. The wordmark and website previews come from Meridius.

Run `node tools/test-card.mjs` from `studio/` to check the tilt, fixed tips, spin direction, continuity at the opening, camera and framing on desktop and mobile.

The work gallery pulls each selected homepage from its own production Vercel domain and displays a scaled, sandboxed preview. Both links open that deployment. The gallery waits for the new preview before changing its heading, links and counter together. It prepares the adjacent sites unless data saving is enabled. When the live markup cannot be fetched, it tries the corresponding local copy.

DM Sans and Phosphor license files are included. The supplied Phosphor web fonts contain the icons used here. To change the subset, update tools/icons.py and run it with fonttools installed. Keyboard users can tab to skip the opening animation. Reduced motion and data-saving preferences start in still-frame mode.

## Website concepts

Each fictional business has four routes. All eight enquiry flows run entirely in the browser. The review screen demonstrates a submission without sending information or accepting a reservation.

From `studio/`, use Python 3.10 or newer after the Vite build to generate the sample routes and deployment manifests. The images are shared with the existing root `dist/assets/` folder. The generated manifests reference the photo and font hashes already uploaded to the Vercel team.

```sh
npm ci
npm run build
python3 concepts/build.py
python3 concepts/export.py
cp -R dist/. ../dist/
```

The copy and routes are in `concepts/data.py` and `concepts/manifest.json`. Each project uses shared styles from `base.css` and its own section in `themes.css`. The standalone sites are published separately from the agency. Deploy the matching `concepts/<key>.json` file list to the existing Vercel project with output directory `dist`.

- [Tutoring](https://meridius-brightpath.vercel.app/) (`bright`)
- [Salon](https://meridius-morrow-studio.vercel.app/) (`morrow`)
- [Retail](https://meridius-olive-thread.vercel.app/) (`olive`)
- [Restaurant](https://meridius-juniper-rye.vercel.app/) (`rye`)
- [Real Estate](https://meridius-field-form.vercel.app/) (`field`)
- [Home Services](https://meridius-northline-home.vercel.app/) (`northline`)
- [Fitness](https://meridius-form-athletics.vercel.app/) (`form`)
- [Dental](https://meridius-harbour-dental.vercel.app/) (`harbour`)
