# Dazzle Admin Workflow

Dazzle now has a lightweight Git-backed admin path for products, articles, policies, and build-safe content generation.

## Admin URL

After deployment, open:

```txt
/admin/
```

The admin panel uses Decap CMS backed directly by GitHub (`priyach36-prog/dazzle`) through the Cloudflare Worker OAuth endpoints (`/api/auth` and `/api/auth/callback` in `worker/index.js`). No Netlify Identity or Git Gateway account is required.

## Cloudflare Workers setup required

### 1. Admin Login (`/admin/` GitHub OAuth)

1. In GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**:
   - **Homepage URL:** `https://mydazzle.in`
   - **Authorization callback URL:** `https://mydazzle.in/api/auth/callback`
2. In Cloudflare Dashboard → **Workers & Pages → `dazzle` → Settings → Variables and Secrets**, add:
   - `GITHUB_CLIENT_ID` (secret/plain)
   - `GITHUB_CLIENT_SECRET` (secret)
3. Redeploy or trigger a Worker build, then open `https://mydazzle.in/admin/` and sign in with GitHub.

### 2. Consultation & Custom Inquiry Delivery (`/api/inquiry`)

Both `/contact/` and the custom product inquiry forms submit to `POST /api/inquiry` on the same Cloudflare Worker (`worker/index.js`). Add one or both delivery channels in Cloudflare Worker Secrets:

- **Email via Resend (recommended):**
  - `RESEND_API_KEY` — Resend API key
  - `INQUIRY_TO_EMAIL` — Destination inbox (defaults to `hello@mydazzle.in`)
  - `INQUIRY_FROM_EMAIL` — Verified sender (defaults to `Dazzle Concierge <concierge@mydazzle.in>`)
- **Webhook (optional — Slack, Discord, Zapier, Make, n8n, Google Sheets):**
  - `INQUIRY_WEBHOOK_URL` — HTTPS webhook URL receiving the structured JSON brief

Every submission is also written to structured Cloudflare Worker logs and hands off to `/thank-you/` with a reference ID and a prefilled WhatsApp continuation button.

Local editing can use Decap's local backend (`npx decap-server`) if needed.

## Product editing model

Products are stored as JSON records:

```txt
src/content/products/*.json
```

The storefront still reads the generated compatibility file:

```txt
src/data/jewelry.js
```

`sync:content` regenerates generated storefront data from admin-editable content records.

## Adding a product

From `/admin/`:

1. Open **Products**.
2. Click **New Product**.
3. Fill the required fields.
4. Upload or select a main image.
5. Add supporting images in **Gallery Images** for older/simple records, or use **Product Portfolio (Labelled Views)** to add a named view, photo, alt text, and caption for each angle.
6. Save the entry.
7. Publish or submit for review, depending on editorial workflow settings.

After the product is committed, run the validation commands before deploying.

## Product image rules & photography system

Product images in `/admin/` → **Products** now connect directly to the product media library:

```txt
public/images/products
```

New images uploaded through the CMS are optimised to WebP at quality 84 with embedded metadata stripped, reducing storefront payloads. Existing files are not rewritten automatically.

The public URL path will be:

```txt
/images/products/<filename>
```

Use lowercase kebab-case filenames matching the product ID (for example `/images/products/oval-solitaire-laboratory-grown-diamond-ring-main.jpg` and supporting angles `-profile.jpg`, `-detail.jpg`, `-hand.jpg`).

When editing a product in `/admin/`, the live preview pane displays the hero photo, labelled portfolio thumbnails, captions, and metal/stone/cut specifications side by side—and flags shared legacy placeholder images, mismatched gallery images, duplicate paths, or missing supporting views before you publish.

Each product page now presents a complete visual portfolio: a large selectable hero image, labelled view thumbnails, captions, a current-view counter, and a keyboard-friendly full-screen viewer with previous/next navigation. Existing `additionalImages` remain supported, so older product records do not need to be migrated immediately.

Recommended portfolio coverage for each piece:

- Hero / full product view
- Side or rear profile showing the setting, clasp, or construction
- Macro diamond and craftsmanship detail
- On-model / on-hand scale view
- Optional lifestyle or packaging image

Every image must depict the same exact design, metal colour, stone shape/count, and setting. Do not fill a portfolio with unrelated stock photos or generated variations.

To audit photography coverage or generate/import specification-matched studio images in bulk:

```bash
# Refresh the 53-product photography manifest and spec-matched studio prompts
npm run photos:manifest

# Generate 2–10 spec-matched studio photos for $0 on Cloudflare Workers AI (10,000 free Neurons/day, no card)
CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... npm run photos:generate -- --generate --all --limit 5 --apply

# Or generate 1–2 photos/day with zero API key via Pollinations (FLUX)
npm run photos:generate -- --generate --all --limit 2 --provider pollinations --apply

# Generate a hero plus multi-angle portfolio for one product
CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... npm run photos:generate:portfolio -- --id oval-solitaire-laboratory-grown-diamond-ring --apply

# Import real photographer studio shoots (<product-id>-main.jpg, -detail.jpg, -profile.jpg, -model.jpg)
# Supporting files are saved as labelled Product Portfolio views.
npm run photos:import -- --dir ./studio-shoot --apply
```

The launch and media audits (`npm run check:product-media`, `npm run check:all`) verify that every referenced image exists and is non-empty, and report cross-product reuse or metal/cut/category mismatches. The default media check reports these quality gaps as warnings so the current legacy catalogue can still build; `npm run check:product-media:strict` treats warnings as failures. Do not publish a product with a missing image or a photo that depicts a different design.

## Blog editing

Blog articles are stored as markdown files:

```txt
src/content/articles/*.md
```

The admin panel supports title, description, publish date, author, hero image, tags, and markdown body.

## Policy editing

The policies page is now sourced from markdown:

```txt
src/content/pages/policies.md
```

The `/policies/` route renders this content through Astro content collections. The admin panel exposes it under **Editable Pages**.

## Business contact settings

Business contact source data now lives in:

```txt
src/content/settings/business-contact.json
```

It generates:

```txt
src/data/businessContact.js
```

The **Site Settings** collection in `/admin/` exposes the business contact fields and the site name / canonical URL fields. These settings are stored in the JSON source files above and regenerated into the storefront data by `npm run sync:settings`. After changing either record, verify the generated values and the public header/footer before publishing.

## Build/deploy commands

Use:

```bash
npm run sync:content
npm run build
npm run check:launch
```

`npm run build` and `npm run check:launch` already run `sync:content` first, so deploy builds pick up product and settings changes automatically.

## Current admin coverage

The admin panel currently manages:

- Products (including product details, pricing, metal / diamond specifications, tags, made-to-order status, lead time, legacy galleries, and labelled multi-image portfolios)
- Blog articles
- Policies page
- Business Contact settings (phone, WhatsApp, email, address, service area, business hours, and social links)
- Site Config (site name and canonical production URL)

## Launch gaps to close

Before public launch, close these items:

- Add real business email.
- Add real address, service-area, or consultation-area copy.
- Add live social profile links.
- Replace the Netlify preview/default domain with the final production domain.
- Add supporting images for `bracelet-large-diamonds`.
- Add supporting images for `simple-silver-necklace`.
- Replace fallback reused images for products that still use another product's images.
- Confirm `/admin/` login works with Netlify Identity and Git Gateway.
- Review final privacy and policy copy with real business details.

## Recommended next admin pass

1. Move `siteConfig.js` to a JSON source.
2. Expose business settings in `/admin/` after the config payload is accepted.
3. Move homepage section copy into content files.
4. Add an automated generated-content drift check when the connector allows the script payload.
