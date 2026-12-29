# WavyThought_Codex

WavyThought_Codex is WavyThought's creative studio website, built with React, Vite, Tailwind CSS, and Three.js. The homepage presents the studio's work and contact form, while `/shop` showcases products and connects purchasing to Shopify.

## Features

- The homepage and shop are rendered to complete HTML at build time. Each page has a canonical URL, sharing metadata and structured data. Both appear in the sitemap and the plain-text guide for agents.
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
2. Review `.env.example` and configure `.env` for your environment. `VITE_WEB3FORMS_ACCESS_KEY` is the public newsletter key. Inquiries retain their separate Web3Forms destination. SMTP credentials are needed only if you use the optional contact relay.
3. Run `npm run dev` and open the Vite URL printed in the terminal. Visit `/shop` to preview the shop.
4. Build with `npm run build`, then use `npm run preview` to check the production build locally.

To use the optional contact relay, set `VITE_CONTACT_PROVIDER=relay`, configure `VITE_CONTACT_ENDPOINT` and the server's SMTP settings, then run `npm run dev:server` in a separate terminal. The relay lives in `server/index.js` and requires its own hosting when used in production.

## Controls

- Use Lights Off to switch the theme.
- Use the pause button on the banner to stop the banner and work carousel. The work strip can also be scrolled manually.
- Browse the work carousel or open See All, then select a photo to view the original at full size.
- Use Tab to reach gallery controls, Left/Right to change an open image or product slide, and Escape to close the current gallery. Closing an image opened from See All returns to that gallery.
- Enter your name, email, and message in the contact form. Use the separate newsletter form to sign up for updates.
- Open `/shop` to browse and sort products and select gallery photos or 3D slides. Drag a 3D model to orbit its center, scroll or pinch to zoom, and use Reset View to restore its starting view. The lamp rotates around its body center.
- Select a Shopify product variant and add it to the cart to continue to checkout, or use a concept's inquiry link.

## Code Maintenance

Product catalog and asset mapping, live pricing, Shopify purchase controls, sorting, and gallery UI are separate modules under `src/shop/`. The Shopify client in `src/lib/` shares one cart across purchase controls. Shared navigation, footer, status, and dialog components live under `src/components/`.

Run `npm run lint` to check code issues, `npm run format` to apply the project's formatting, and `npm run format:check` to verify it. Prettier is pinned in the development dependencies, with two-space indentation, single quotes, and no semicolons. Site focus styles and shared typography are defined in `src/index.css`.

Run `npm test` to check photo metadata removal, model centering, camera framing, and reset behavior. Product-specific 3D pivots are set in the shop catalog. After a production build, run `npm run test:pages` to verify the rendered pages, previews and discovery files.

The site respects reduced-motion preferences for the hero, banner, and scrolling. Check both themes and mobile layouts when changing shared components.

## Gallery Previews

Run `python scripts/generate_site_previews.py` with Pillow to refresh the responsive logos, decorative artwork and product graphics. Run `node scripts/optimize_sticker.mjs` to rebuild the lightweight sticker model from the original CAD export. These generated assets are checked in.

The original portfolio photos remain in `public/Work Samples/`. Checked-in 480px and 960px WebP previews live in `public/work-previews/`, so building the site does not require Python. The production build strips location metadata from the full-size JPEG copies in `dist/Work Samples/` and `dist/assets/` without changing the source images. Deploy the output of `npm run build` to include this protection.

After changing original photos, regenerate the previews with `python scripts/generate_work_previews.py`. The script requires Pillow, preserves the originals, and checks image dimensions and filename collisions. Keep the portfolio filenames and captions in `src/lib/workSamples.js` aligned with the originals. Add shop-specific previews and captions in `src/shop/catalog.js`.

The image sitemap and AI guide use the 960px WebP previews. Shared photos reuse the same URL in both galleries. Each production build checks that linked previews exist. Shop photos without a configured preview stay out of the image listings.

## Deployment

- [WavyThought](https://www.wavythought.com/)
- [Shop](https://www.wavythought.com/shop)
- Source repository: [Mthor5/WavyThought_Codex](https://github.com/Mthor5/WavyThought_Codex)

Vercel is connected to the repository's `main` branch. Pushing a commit to `main` triggers a deployment. Commit source changes and any generated gallery previews; Vercel builds the site with `npm run build` and serves the resulting `dist` directory. Local build output does not need to be committed.

`scripts/prerender.mjs` builds the two pages and generates `robots.txt`, `sitemap.xml`, `image-sitemap.xml` and `llms.txt`. Vercel serves `shop.html` at `/shop` and returns a 404 for unknown paths. The short domain redirects to the same path on `www.wavythought.com`. DNS and certificate management are separate from the build. The optional Express contact relay is hosted separately.
