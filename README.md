# Grounded Tree Service: website

Static site for groundedtreeservices.com. No frameworks and no npm dependencies. A small Node script generates plain HTML into `dist/`, which can be deployed to any static host.

## Commands

```
npm run build     # generate dist/
npm run serve     # preview dist/ at http://localhost:4321
npm run dev       # build + serve
npm run images    # regenerate responsive WebP images from originals/ (needs Python + Pillow)
```

## GitHub Pages preview
Every push to `main` runs `.github/workflows/pages.yml`, which builds the site and publishes it to GitHub Pages at the custom domain www.groundedtreeservices.com (the build writes `dist/CNAME`; the apex domain redirects to `www`). Old Webflow URLs get small forwarding pages, since GitHub Pages ignores `_redirects`. `dist/` is not committed; it is always regenerated.

## Where things live

| Path | What |
| --- | --- |
| `src/data.mjs` | All content: contact details, Jobber link, the 8 services, portfolio, testimonials, service-area towns |
| `src/build.mjs` | Page templates, SEO/schema, sitemap, redirects |
| `src/assets/css/site.css` | Design system and layouts |
| `src/assets/js/site.js` | Header, menus, reveal motion, gallery, lightbox, contact form, mobile sticky CTA |
| `originals/` | Original company photos taken from the previous site |
| `tools/process-images.py` | Builds `src/assets/img/*.webp` (responsive sizes) and `manifest.json` |

## Pages and URLs

`/`, `/services/`, `/services/{tree-removal, tree-trimming, plant-health-care, stump-removal, chip-recycling, tree-planting, debris-removal, honeybee-tree-removal}/`, `/about/`, `/our-work/`, `/service-area/`, `/contact/`, `/privacy-policy/`, `/terms-of-service/`, plus `404.html`.

### Keeping existing SEO value
- The old site's indexed URLs were `/`, `/privacy-policy` and `/terms-of-service`. All three are kept.
- The old single-page anchors (`/#About`, `/#Contact`, `/#Service-Area`, `/#Service-Details`) are redirected client-side to the new pages.
- `dist/_redirects` (Netlify / Cloudflare Pages) and `dist/vercel.json` (Vercel) 301 common alias paths such as `/about-us`, `/contact-us` and `/gallery`.
- Canonical URLs, `sitemap.xml`, `robots.txt`, LocalBusiness, Service, FAQ and Breadcrumb structured data are generated. After launch, submit the new sitemap in Google Search Console.

## Integrations
- **Jobber**: every "Free Estimate" button opens the existing Jobber client-hub request form (`site.jobber` in `data.mjs`).
- **Google Analytics 4**: the existing `G-HZ5PYZN87Q` tag. It loads only on `*.groundedtreeservices.com`, so local previews don't pollute the stats. Estimate clicks and form sends are tracked as `generate_lead` events.
- **Contact form**: set `site.formEndpoint` in `data.mjs` to a form-backend URL (for example Formspree) and the form posts directly. While it's empty, submitting opens a pre-filled email to clarissa@groundedtreeservices.com.

## Content rules
Copy is rewritten from the previous site without adding capabilities. The only certification-adjacent claim, "ISA best practices", comes from the company's own Terms of Service. Don't add awards, certifications, statistics or reviews the company hasn't supplied. To add genuine reviews, append them to `testimonials` in `data.mjs`.

## To confirm with the client before launch
1. **Brand mark**: the header uses the company's own tree icon in bronze with a serif wordmark, in place of the bright green/orange logo. The original logo files are in `originals/`.
2. **Testimonial attribution**: the review came from a graphic on the old site with no name shown, so it's credited to "Stark County homeowner". Swap in a name if the client has permission to use one.
3. **Service-area towns**: the old site advertised "Stark County, from Massillon to Louisville", and Canal Fulton appears in their BBB listing. The other towns listed are Stark County communities; trim the `towns` list if any aren't served.
4. **"Our first removal as Grounded Tree, August 2024"** (About page caption): the date comes from the original photo's file name.
5. **Tree planting photo** (`balled-trees`) came from the old site. If it's a nursery or stock photo rather than their own, replace it.
6. **Contact form backend**: decide whether to use a form service or keep the email fallback.
