# WavyThought_Codex

WavyThought_Codex is WavyThought's creative studio website, built with React, Vite, Tailwind CSS, and Three.js. The homepage presents the studio's work and contact form, while `/shop` showcases products and connects purchasing to Shopify.

## Features

- The homepage and shop are rendered to complete HTML at build time. Each page has a canonical URL, sharing metadata and structured data. Both appear in the sitemap and the plain-text guide for agents.
- The homepage and shop share responsive navigation, typography, buttons, galleries and a footer with the current year.
- The interactive 3D sculpture responds to pointer movement. The site follows the device theme until a visitor chooses light or dark mode.
- Pointer animation updates the sculpture without rerendering the homepage; model materials are prepared once and cleaned up when released.
- Work carousel, See All gallery, and full-screen photo viewer.
- Responsive WebP previews and optimized large gallery photos that load as needed.
- Separate homepage and shop bundles, with shop 3D viewers and product models loaded when their slides are opened.
- Product galleries, sorting, Shopify purchasing for the sticker and lamp, and inquiry links for other concepts.
- Shopify cart, account, and checkout controls.
- A read-only [product feed](https://www.wavythought.com/api/products) for the shop's purchasable items. Each variant has a price, currency and availability.
- Production-only Vercel Web Analytics and Speed Insights for the homepage and shop.
- Shared site controls and galleries with keyboard navigation, focus containment, loading feedback, and retry controls.
- Web3Forms contact and newsletter forms, plus an optional Express and Nodemailer contact relay.

## Getting Started

1. Install dependencies with `npm install`.
2. The default site runs without a local settings file. To override settings, copy `.env.example` to `.env.local`, which Git ignores. `VITE_WEB3FORMS_ACCESS_KEY` maps to **Wavythought contact page** for inquiries. `VITE_WEB3FORMS_NEWSLETTER_KEY` maps to **Email sign up** for newsletter requests. These are separate Web3Forms inboxes. A signup registers a request, without adding the address to a mailing platform. SMTP credentials are needed only if you use the optional contact relay.
3. Run `npm run dev` and open the Vite URL printed in the terminal. Visit `/shop` to preview the shop.
4. Build with `npm run build`, then use `npm run preview` to check the production build locally.

To use the optional contact relay, set `VITE_CONTACT_PROVIDER=relay`, configure `VITE_CONTACT_ENDPOINT` and the server's SMTP settings, then run `npm run dev:server` in a separate terminal. The relay lives in `server/index.js` and requires its own hosting when used in production.

## Controls

- Use Home, Shop, Work and Contact to navigate from either page. The arrow in the footer takes you back to the top.
- Use the Lights On or Lights Off tab on the right edge to switch themes, even inside an open gallery. On short screens the tab shows only the sun or moon. The browser remembers your choice across both pages when local storage is available.
- Pause the announcement with the button at the top. On the homepage this also pauses the work carousel.
- Use the carousel arrows, swipe or drag to browse work. Open See All to view the full collection and select a photo to enlarge it.
- Use Tab to reach gallery controls, Left/Right to change an open image or product slide, and Escape to close the current gallery. Closing an image opened from See All returns to that gallery.
- Enter your name, email, and message in the contact form. Use the separate newsletter form to sign up for updates.
- Open `/shop` to browse and sort products and select gallery photos or 3D slides. Drag a 3D model to orbit its center, scroll or pinch to zoom, and use Reset View to restore its starting view. The lamp rotates around its body center.
- Select a Shopify product variant and add it to the cart to continue to checkout, or use a concept's inquiry link.

## Code Maintenance

Product catalog and asset mapping, live pricing, Shopify purchase controls, sorting, and gallery UI are separate modules under `src/shop/`. The Shopify client in `src/lib/` shares one cart across purchase controls. Shared navigation, footer, status, and dialog components live under `src/components/`.

Run `npm run lint` to check code issues, `npm run format` to apply the project's formatting, and `npm run format:check` to verify it. Prettier is pinned in the development dependencies, with two-space indentation, single quotes, and no semicolons. Site focus styles and shared typography are defined in `src/index.css`.

Run `npm test` to check source photo privacy, gallery optimization, model centering, forms, purchase controls, the product feed and measurement filters. The tests use simulated submissions and purchases. Product-specific 3D pivots are set in the shop catalog. After a production build, run `npm run test:pages` to verify the rendered pages, published photos and discovery files.

The site respects reduced-motion preferences for the hero, banner, and scrolling. Check both themes and mobile layouts when changing shared components.

## Gallery Previews

Run `python scripts/generate_site_previews.py` with Pillow to refresh the responsive logos, decorative artwork and product graphics. Run `node scripts/optimize_sticker.mjs` to rebuild the lightweight sticker model from the original CAD export. These generated assets are checked in.

Keep camera originals outside this public repository. Store only metadata-cleaned, full-resolution photos in `public/Work Samples/` and `src/assets/products/`. Run `npm test` before committing. Publishing a clean replacement leaves earlier versions in Git history. Checked-in 480px and 960px WebP previews live in `public/work-previews/`, so building the site does not require Python.

The production build sanitizes the gallery copies again and uses Sharp to generate JPEGs up to 2400 pixels on the long edge. It respects orientation, preserves color profiles and avoids upscaling. Re-encoded images use standard progressive JPEG without auxiliary HDR frames. Bump `galleryPhotoVersion` in `src/lib/workSamples.js` when changing the encoder settings so returning visitors receive the new files.

After changing original photos, regenerate the previews with `python scripts/generate_work_previews.py`. The script requires Pillow, preserves the originals, and checks image dimensions and filename collisions. Keep the portfolio filenames and captions in `src/lib/workSamples.js` aligned with the originals. Add shop-specific previews and captions in `src/shop/catalog.js`.

The image sitemap and AI guide use the 960px WebP previews. Shared photos reuse the same URL in both galleries. Each production build checks that linked previews exist. Shop photos without a configured preview stay out of the image listings.

## Deployment

- [WavyThought](https://www.wavythought.com/)
- [Shop](https://www.wavythought.com/shop)
- Source repository: [Mthor5/WavyThought_Codex](https://github.com/Mthor5/WavyThought_Codex)

Vercel is connected to the repository's `main` branch. Pushing a commit to `main` triggers a deployment. Commit source changes and any generated gallery previews; Vercel builds the site with `npm run build` and serves the resulting `dist` directory. Local build output does not need to be committed.

`scripts/prerender.mjs` builds the two pages and generates `robots.txt`, `sitemap.xml`, `image-sitemap.xml` and `llms.txt`. Vercel serves `shop.html` at `/shop` and returns a 404 for unknown paths. The short domain redirects to the same path on `www.wavythought.com`. DNS and certificate management are separate from the build. The optional Express contact relay is hosted separately.

Vercel also deploys `api/products.js` as a function. Both Vite servers expose the same endpoint at `/api/products`. It reads the two configured Shopify products, omits custom concepts, and caches offers for up to five minutes. It returns a temporary error when current stock cannot be verified. A host that only serves `dist` would need to provide this function separately.

Web Analytics records page views and Speed Insights measures real page loads on `www.wavythought.com`. The site excludes preview URLs, query parameters, fragments, custom events and browsers signaling Do Not Track or Global Privacy Control. It does not send form entries or checkout details to these tools.
