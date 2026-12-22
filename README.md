# ZARÉNA

Premium Pakistani women's fashion e-commerce — React + Tailwind + Supabase.

**Elegance Woven in Every Thread.**

---

## Run it right now (no setup)

```bash
npm install
npm run dev
```

Open http://localhost:5173.

The site boots in **demo mode**: a sample catalogue of 12 lawn suits lives in your
browser's localStorage so you can walk the whole design — browse, filter, add to bag,
apply a coupon, check out, and use the admin dashboard — before touching a database.

Demo mode is for looking at the design only. Accounts are **not authenticated**, data
lives in one browser, and nothing is shared between devices. A yellow "Demo mode" card
sits in the corner until you connect Supabase, so nobody mistakes it for a live shop.

---

## Go live with Supabase

### 1. Create the project
Make a project at [supabase.com](https://supabase.com). From **Project Settings → API**
copy the **Project URL** and the **anon / public** key.

### 2. Configure the environment
```bash
cp .env.example .env
```
Fill in:
```
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_WHATSAPP_NUMBER=923001234567
VITE_DELIVERY_CHARGE=250
VITE_FREE_DELIVERY_OVER=5000
```
Restart the dev server. The demo card disappears — you are on the real database.

> **Never put the `service_role` key in this project.** Anything prefixed `VITE_` is
> compiled into the public JavaScript bundle and is readable by every visitor. The anon
> key is designed to be public; it is safe only because Row Level Security guards every
> table, which `02_security.sql` sets up.

### 3. Create the schema
In **Supabase → SQL Editor**, run these files in order:

| File | What it does |
|---|---|
| `supabase/01_schema.sql` | Tables, relationships, triggers, rating aggregation |
| `supabase/02_security.sql` | Row Level Security, `create_order`, coupon validation, storage buckets |
| `supabase/03_seed_demo.sql` | *Optional* — 12 placeholder products so the design has something in it |
| `supabase/04_make_admin.sql` | Promotes one account to administrator |

### 4. Make yourself admin
Register on the site normally, then edit `04_make_admin.sql` to use your email and run it.

There is deliberately no way to grant admin from the browser — a database trigger blocks
a customer from setting their own `is_admin` flag.

### 5. Add your real catalogue
Delete the demo products (`delete from public.products;`) and add your own through
**Admin → Products**, uploading photographs as you go.

---

## What is actually built

**Storefront** — cinematic homepage (announcement bar, transparent nav over a full-screen
hero, animated logo, new arrivals, categories, featured lawn, luxury editorial banner,
best sellers, testimonials, Instagram grid, newsletter), collection pages with price /
fabric / colour / pieces / stock filters and five sort orders, product pages with gallery,
click-to-zoom, specs, tabs and reviews, quick view, wishlist, cart drawer, full cart,
checkout, order confirmation and guest order tracking.

**Accounts** — register, sign in, profile with a saved default address, order history with
a live status timeline, wishlist, review submission.

**Admin** — overview with revenue and order counts, product CRUD with multi-image upload,
category management, order management with status and customer-visible tracking notes,
review moderation, coupon management.

**Database** — 9 tables (`profiles`, `categories`, `products`, `product_images`, `orders`,
`order_items`, `reviews`, `wishlists`, `coupons`) plus `store_settings`, with foreign keys,
check constraints, indexes and RLS on every one.

---

## How the money is kept honest

Prices are **never trusted from the browser.** Checkout calls a `create_order` database
function that re-reads every price from the `products` table, re-checks stock, re-validates
the coupon and recomputes delivery server-side. Editing the cart in devtools changes nothing.

Coupon codes are **not** readable by the public. `coupons` has no public select policy;
the storefront checks one code at a time through `validate_coupon()`, so nobody can dump
your discount list.

---

## How reviews are kept honest

No fake reviews ship with this project, and the testimonial section renders labelled
placeholders rather than invented quotes until real approved reviews exist. Writing or
buying reviews misleads shoppers and is unlawful advertising in Pakistan, the UK and the EU.

- A review can only be written by a signed-in customer, one per product.
- It lands as `pending` and is invisible until an admin approves it.
- The **Verified Purchase** badge is set by a database trigger that checks the customer
  actually has a `shipped` or `delivered` order containing that product. It cannot be
  faked from the browser or the admin panel.
- `products.rating_avg` and `rating_count` are maintained by a trigger over approved
  reviews only.

---

## Photography

The brief calls for editorial photography, and this project ships with none — using
someone else's fashion images would be copyright infringement. Every image position is a
**picture slot**: a labelled placeholder showing exactly what belongs there and at what
aspect ratio.

- Product photos: upload through **Admin → Products**. The first image is the grid image,
  the second is the hover swap.
- Hero, category tiles, editorial banner, Instagram grid: replace the slots in
  `src/components/home/Hero.jsx` and `src/components/home/Sections.jsx`.

Shoot at 3:4 for products and compress before upload — Supabase storage is billed by volume.

---

## Still to wire up before launch

These are honest gaps, not oversights:

1. **Newsletter** — the form validates and confirms but stores nothing. Connect Mailchimp,
   Klaviyo or Brevo, or add a `subscribers` table. See `Newsletter` in `Sections.jsx`.
2. **Online payment** — only Cash on Delivery is enabled, and it is genuinely functional.
   Card and wallet payments need a merchant account (JazzCash, Easypaisa, Safepay, Stripe)
   and a server-side webhook. Do not fake this.
3. **Order notification emails** — nothing is emailed yet. Add a Supabase Edge Function
   on insert to `orders`, or use Resend / Brevo.
4. **Legal pages** — `/privacy`, `/terms`, `/returns` and `/delivery` contain sensible
   starting text for a Pakistani clothing shop. Have them reviewed against Pakistan's
   Personal Data Protection legislation before you launch. They are not legal advice.
5. **Instagram feed** — the grid links to Instagram but is not connected to its API.
6. **Real courier tracking** — tracking notes are typed by the admin. Integrating
   Leopards or TCS would make them automatic.

---

## Project layout

```
supabase/          SQL — schema, RLS, seed, admin
src/
  lib/             config, Supabase client, data layer, admin API, formatting
  context/         auth, cart, wishlist, toast
  components/
    brand/         the ZARÉNA logo as React (mark, wordmark, lockups)
    layout/        announcement bar, navbar, footer, cart drawer, WhatsApp
    ui/            icons, reveal, rating, badges, price, picture slots
    product/       card, grid, quick view, filters
    reviews/       list, form, summary
    admin/         admin shell
  pages/           storefront pages + pages/admin/*
```

`src/lib/api.js` is the one place that talks to data. It has two backends behind the same
functions — Supabase when configured, the demo store when not — so no page component ever
knows which one is running.

---

## Brand

| Token | Hex | Use |
|---|---|---|
| Warm ivory | `#F8F5EF` | Page ground |
| Champagne gold | `#C5A46D` | Accent, rules, the woven thread |
| Deep maroon | `#542B36` | Headings, primary buttons, footer |
| Soft beige | `#E9DFD1` | Section grounds, image wells |
| Charcoal | `#252525` | Body text |

Headings are Cormorant Garamond; body is Inter. The logo lives in
`src/components/brand/Logo.jsx` as vector paths — it scales to any size without an image
file, and `public/favicon.svg` is the same mark.

---

## Accessibility

Real `<button>`, `<a>` and `<label>` elements throughout, a skip link, visible keyboard
focus, `aria-label` on every icon-only control, live regions on the toast and quantity
steppers, and `prefers-reduced-motion` honoured — all animation collapses to its finished
state for anyone who has asked their system to reduce motion.

---

## Deploy

```bash
npm run build      # outputs dist/
```

Any static host works (Vercel, Netlify, Cloudflare Pages). Set the same `VITE_` variables
in the host's environment. Because this is a single-page app, add a rewrite so every path
serves `index.html` — on Netlify, `/* /index.html 200`; Vercel and Cloudflare Pages detect
Vite and do it for you.
