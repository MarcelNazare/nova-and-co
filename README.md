# Nova & Co.

**Modern Shopping. Thoughtfully Delivered.**

An online storefront for Nova & Co., a retail and commerce brand starting in Zambia, offering beauty, hair, fashion accessories and lifestyle products. Customers fill a bag and send their order on WhatsApp. Content is managed with Keystatic.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Managing the store](#managing-the-store)
- [How ordering works](#how-ordering-works)
- [Brand](#brand)
- [Project structure](#project-structure)
- [Publishing](#publishing)
- [Editing on the live site](#editing-on-the-live-site)
- [Launch checklist](#launch-checklist)
- [Troubleshooting](#troubleshooting)

## Features

- Shop with category filters and search
- Product pages with options (such as colour or size) and multiple photos
- Shopping bag with quantities, delivery areas and an estimated total
- Orders and personal shopping requests sent through WhatsApp
- Editable products, categories, settings, home page and About page
- Animated home page, page transitions and an add-to-bag effect
- Mobile navigation with a full-screen menu
- Reduced motion support for visitors who ask for it on their device
- Automatic shrinking of large product photos when the site is built

## Tech stack

| Tool | Used for |
|---|---|
| [Astro](https://docs.astro.build) | Pages and site build |
| [Keystatic](https://keystatic.com/docs) | Content management (CMS) |
| React | Runs the Keystatic admin |
| Sharp | Photo shrinking |
| Netlify adapter | Optional online admin |
| Manrope and Inter | Fonts, hosted with the site |

There is no database. Content is stored as files in the project.

## Getting started

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev
```

| Page | Address |
|---|---|
| Shop | http://localhost:4321 |
| Admin | http://127.0.0.1:4321/keystatic |

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site and admin on your computer |
| `npm run build` | Creates the version you publish |
| `npm run preview` | Shows the built static site on your computer |

## Managing the store

Open the admin, make your change and press **Save**.

| Section | What you can edit |
|---|---|
| Products | Name, category, price, photos, descriptions, options, availability, home page feature |
| Categories | Name, one-line description, position |
| Store settings | WhatsApp number, email, social links, delivery areas and fees, promo messages, announcement bar |
| Home page | Headline, introduction, personal shopping text |
| About page | Company description, operating model, services, future plans, mission, vision |

The home page also displays the mission from the About page.

### Add a product

1. Open **Products** and press **Add**.
2. Enter the name and choose a category.
3. Enter the price in Kwacha, or leave it empty to show "Price on request".
4. Upload the photos and write a short description.
5. For choices such as shade or length, fill in **Option name** and add each option. All options share one price.
6. Tick **Show on the home page** to feature it.
7. Press **Save**.

To stop orders for a product without deleting it, untick **Available to order**.

### Upload product pictures

1. Open a product.
2. Under **Main photo**, press **Choose file**. This picture appears in the shop.
3. For extra pictures, go to **More photos**, press **Add**, choose a file and confirm. Repeat for each.
4. Press **Save**.

Photo tips:

- Use JPG, PNG or WebP. Convert iPhone HEIC files to JPG first.
- Square pictures look best.
- PNG cut-outs with a transparent background suit the home page animations best.
- Large photos are shrunk to fit within 1400 × 1400 pixels in the built site. Your originals are not changed.

## How ordering works

1. The customer adds products to the bag.
2. They enter their name, delivery area, address and any notes.
3. **Send order on WhatsApp** opens a pre-written message.
4. The customer presses send.
5. You confirm availability, the total, payment and delivery in the chat.

The website takes no payments and keeps no record of orders. Your WhatsApp chat is the order record. The bag is saved in the customer's own browser.

Check prices before confirming an order, because the customer can edit the message before sending it.

## Brand

| Colour | Code |
|---|---|
| Charcoal | `#17191D` |
| Champagne | `#D6B77D` |
| Ivory | `#F5F0E8` |
| Sage | `#A9B8A7` |

| Typeface | Used for |
|---|---|
| Manrope | Headings and brand communications |
| Inter | Body text and digital interfaces |
| Manrope SemiBold | Promotional messages |

Colours are set at the top of `src/styles/global.css`. A few also appear in `src/lib/motion.ts`, `src/layouts/Base.astro` and `public/favicon.svg`.

## Project structure

```text
nova-and-co/
├── astro.config.mjs        Site configuration
├── keystatic.config.ts     Fields available in the admin
├── shrink-photos.mjs       Photo shrinking during builds
├── .env.example            Settings for the online admin
├── public/
│   ├── favicon.svg
│   └── images/products/    Uploaded product photos
└── src/
    ├── components/         Product card and ordering steps
    ├── content/            Content saved by the admin
    ├── layouts/            Header, mobile menu and footer
    ├── lib/                Content reading, bag, WhatsApp links, animations
    ├── pages/              Website pages
    └── styles/global.css   Colours, type and layout
```

### Pages

| Address | Page |
|---|---|
| `/` | Home |
| `/shop` | All products |
| `/shop/product-name` | A single product |
| `/bag` | Bag and order form |
| `/personal-shopping` | Item sourcing request |
| `/about` | About, mission and vision |

## Publishing

By default the site is static:

```bash
npm run build
```

Upload the contents of the `dist/` folder to a static web host, at the root of your domain. The admin is not included, so edit on your computer, build again and upload the new files.

## Editing on the live site

This lets you edit and upload photos from any browser, including your phone. It uses GitHub to store changes and Netlify to host the site.

1. Push the project to a GitHub repository.
2. Copy `.env.example` to `.env`, remove the `#` before `PUBLIC_KEYSTATIC_GITHUB_REPO` and enter your repository.
3. Run `npm run dev`, open the admin and follow the prompts to create the GitHub app. Keystatic adds the other values to `.env`.
4. Import the repository into Netlify and add the same variables there.
5. In the GitHub app settings, add this callback address, using your domain:
   `https://YOUR-DOMAIN/api/keystatic/github/oauth/callback`
6. Deploy, then open `https://YOUR-DOMAIN/keystatic`.

Saving requires write access to the repository. Each save triggers a new deployment, so changes take a short while to appear.

**Never commit your `.env` file.** It holds private keys and is already listed in `.gitignore`.

To use a different host, replace the adapter in `astro.config.mjs`.

## Launch checklist

- [ ] Add the WhatsApp number in **Store settings**: country code first, without `+` or a leading 0 (for Zambia, starting 260)
- [ ] Replace the sample products, prices, options, drawings and descriptions
- [ ] Add real delivery areas and fees
- [ ] Add the email address and social links
- [ ] Check the wording on every page, including the ordering steps in `src/components/Steps.astro`
- [ ] Run `npm audit` and review any reported vulnerabilities
- [ ] Place a test order from a real phone

## Troubleshooting

| Problem | What to do |
|---|---|
| WhatsApp asks you to pick a contact | Add the WhatsApp number in **Store settings** |
| A change is missing from the live site | Build and upload again, or check the latest Netlify deployment |
| The admin is missing from the live site | This is expected for a static site. See [Editing on the live site](#editing-on-the-live-site) |
| `npm install` or `npm run dev` fails | Check that `node -v` shows 22.12 or newer |
| Categories do not slide sideways | The effect only runs on large screens with motion enabled. Elsewhere they stack or form a grid |