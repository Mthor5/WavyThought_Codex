# WavyThought_Codex

WavyThought_Codex is WavyThought's creative studio website, built with React, Vite, Tailwind CSS, and Three.js. The homepage presents the studio's work and contact form, while `/shop` showcases products and connects purchasing to Shopify.

## Features

- Interactive 3D hero and a Lights Off toggle that updates the site's theme.
- Pointer animation updates the sculpture without rerendering the homepage; model materials are prepared once and cleaned up when released.
- Work carousel, See All gallery, and full-screen photo viewer.
- Responsive WebP gallery previews that load as needed; the photo viewer retains the original images.
- Separate homepage and shop bundles, with shop 3D viewers and product models loaded when their slides are opened.
- Product galleries, sorting, Shopify purchasing for the sticker and lamp, and inquiry links for other concepts.
- Shopify cart, account, and checkout controls.
- Shared site controls and galleries with keyboard navigation, focus containment, loading feedback, and retry controls.
- Web3Forms contact and newsletter forms, plus an optional Express and Nodemailer contact relay.

## Getting Started

1. Install dependencies with `npm install`.
2. Review `.env.example` and configure `.env` for your environment. `VITE_WEB3FORMS_ACCESS_KEY` is the public Web3Forms access key. SMTP credentials are needed only if you use the optional contact relay.
3. Run `npm run dev` and open the Vite URL printed in the terminal. Visit `/shop` to preview the shop.
4. Build with `npm run build`, then use `npm run preview` to check the production build locally.

To use the optional contact relay, configure `VITE_CONTACT_ENDPOINT` and the server's SMTP settings, then run `npm run dev:server` in a separate terminal. The relay lives in `server/index.js` and requires its own hosting when used in production.

## Controls

- Use Lights Off to switch the theme.
- Browse the work carousel or open See All, then select a photo to view the original at full size.
- Use Tab to reach gallery controls, Left/Right to change an open image or product slide, and Escape to close the current gallery. Closing an image opened from See All returns to that gallery.
- Enter your name, email, and message in the contact form. Use the separate newsletter form to sign up for updates.
- Open `/shop` to browse and sort products and select gallery photos or 3D slides. Drag a 3D model to orbit its center, scroll or pinch to zoom, and use Reset View to restore its starting view. The lamp rotates around its body center.
- Select a Shopify product variant and add it to the cart to continue to checkout, or use a concept's inquiry link.

## Code Maintenance

Product catalog and asset mapping, live pricing, Shopify purchase controls, sorting, and gallery UI are separate modules under `src/shop/`. The Shopify client in `src/lib/` shares one cart across purchase controls. Shared navigation, footer, status, and dialog components live under `src/components/`.

Run `npm run lint` to check code issues, `npm run format` to apply the project's formatting, and `npm run format:check` to verify it. Prettier is pinned in the development dependencies, with two-space indentation, single quotes, and no semicolons. Site focus styles and shared typography are defined in `src/index.css`.

Run `node --test src/lib/modelView.test.js` to check model centering, camera framing, and reset behavior. Product-specific 3D pivots are set in the shop catalog.

The site respects reduced-motion preferences for the hero, banner, and scrolling. Check both themes and mobile layouts when changing shared components.

## Gallery Previews

The original portfolio photos remain in `public/Work Samples/`. Checked-in 480px and 960px WebP previews live in `public/work-previews/`, so building the site does not require Python.

After changing original photos, regenerate the previews with `python scripts/generate_work_previews.py`. The script requires Pillow, preserves the originals, and checks image dimensions and filename collisions. Keep the gallery's image list in `src/components/WorkSamples.jsx` aligned with the original filenames.

## Deployment

- Live website: [wavy-thought-codex.vercel.app](https://wavy-thought-codex.vercel.app/)
- Shop: [wavy-thought-codex.vercel.app/shop](https://wavy-thought-codex.vercel.app/shop)
- Source repository: [Mthor5/WavyThought_Codex](https://github.com/Mthor5/WavyThought_Codex)

Vercel is connected to the repository's `main` branch. Pushing a commit to `main` triggers a deployment. Commit source changes and any generated gallery previews; Vercel builds the site with `npm run build` and serves the resulting `dist` directory. Local build output does not need to be committed.

The rewrite in `vercel.json` sends routes to `index.html`, allowing direct visits to `/shop`. The optional Express contact relay is separate from this static deployment.
