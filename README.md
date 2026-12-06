# Glamour

A skincare and makeup online store, built as a full-stack portfolio project with Next.js, Prisma and PostgreSQL.

> **Demo project.** Glamour is not a real store: no payments are taken and no orders are fulfilled. Please don't enter real personal data.

**Live demo:** https://glamour-shop-ten.vercel.app/

## Screenshots

![Home](docs/screenshots/home.png)
![Shop with filters](docs/screenshots/shop.png)
![wishlist page](docs/screenshots/wishlist.png)
![Admin dashboard](docs/screenshots/admin.png)
![Mobile](docs/screenshots/mobile.png)


## What it does

### Shopping

- Browse by category (skincare, makeup, tools). The filters change per category: skincare is grouped into face, hair and body care, makeup into face, lips and eyes. They are built from the product types that actually exist in the database.
- Search, skin type filter, price range and sorting. Filters live in the URL, so a filtered view can be shared.
- Product pages with shade swatches, quantity picker, stock awareness and related products.
- A cart that persists in the browser and belongs to the logged-in account (it is emptied on logout or when switching accounts, but a guest's cart is kept when they log in).
- Wishlist saved in the database.
- Checkout with cash on delivery, and an order confirmation page.
- Accounts: register, log in, log out.

### Admin

- Dashboard with order count, pending orders, revenue and low-stock products.
- Order management: update status (pending, shipped, delivered, cancelled). Cancelling an order puts the stock back.
- Product management: create, edit and delete. Products that already have orders can't be deleted.
- Admin access is checked on the server against the database, not only against the session token.

### Design and UX

- Custom brand: colour palette, Playfair Display and Inter, logo mark.
- Responsive layout, with a slide-in menu and a bottom filter sheet on mobile.
- Motion: scroll reveal, hero entrance, marquee, hover effects. All of it respects `prefers-reduced-motion`.
- Accessibility basics: skip link, labelled form fields, native `<dialog>` for menus and modals (Esc to close, focus handling), visible focus styles.
- Sample policy pages: shipping, returns, privacy, terms.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| Styling | Tailwind CSS v4, lucide-react icons |
| Database | PostgreSQL (Neon) with Prisma 7 |
| Auth | Auth.js v5 (credentials, JWT sessions), bcryptjs |
| State and validation | Zustand (cart), Zod |
| Hosting | Vercel |

## Getting started

You need Node.js 20 or newer and a PostgreSQL database (I used a free Neon project).

```bash
git clone https://github.com/malakalmasri76/glamour-shop.git
cd glamour-shop
npm install
```

Create your env file from the template (`Copy-Item .env.example .env` on Windows PowerShell) and fill it in:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=verify-full"
AUTH_SECRET="a-random-32-byte-string"
```

You can generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Create the tables, add the sample products and start the app:

```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Open http://localhost:3000.

### Making an admin account

Register a normal account first, then open Prisma Studio:

```bash
npx prisma studio
```

In the `User` table change your user's `role` to `ADMIN`, then log out and log back in. An **Admin** button appears in the header.

### Optional: more products and images

| Command | What it does |
| --- | --- |
| `npm run import:makeup` | Imports makeup products (with shades) from the public Makeup API. Broken image links are skipped. |
| `npm run import:skincare` | Imports skincare products from DummyJSON. |
| `npx tsx prisma/add-hair-body.ts` | Adds sample hair care and body care products. |
| `npm run images:todo` | Lists products without images, with search links and the file name to use. |
| `npm run images:local` | Links images from `public/products/<slug>.jpg` to the matching products. |

The seed and import scripts only add products that don't exist yet, so they are safe to run again.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |

`postinstall` runs `prisma generate`, so the generated client is created on every install (it is not committed).

## Project structure

```
prisma/            schema, migrations, seed and import scripts
public/            hero and category photos, product images
src/
  app/             routes: shop, cart, checkout, orders, wishlist, admin, policies, auth
    actions/       server actions (auth, orders, wishlist, admin, products)
  components/      UI components (navbar, product card, filters, forms)
  lib/             prisma client, cart store, pricing, catalog config, helpers
  auth.ts          Auth.js configuration
```

## Decisions worth mentioning

- **Prices are never trusted from the browser.** The cart only sends product ids, quantities and shades. The server reads the real prices and stock from the database when an order is placed.
- **Orders and stock change together.** Stock is decremented inside a database transaction with a guarded update, so two people can't buy the last item at once and a failed order doesn't leave half-written data.
- **Cache Components.** Anything that reads the database or the session sits inside `<Suspense>`, so the page shell renders immediately and the dynamic parts stream in.
- **No middleware or proxy for auth.** Protected pages and every admin action check the session (and the user's role in the database) themselves.
- **Hydration-safe cart.** The cart lives in localStorage, so components that show it wait until the client has hydrated, which avoids server/client mismatches.

## Known limitations

- No online payments, only cash on delivery.
- No password reset or email verification.
- No "my orders" list page yet (an order can be opened from its confirmation page).
- Product images are added as URLs or local files, there is no upload.
- The product catalog comes from sample data and public demo APIs, so descriptions and prices are not real.

## Credits

- Photos from [Pexels](https://www.pexels.com) and [Unsplash](https://unsplash.com).
- Product data from the [Makeup API](https://makeup-api.herokuapp.com) and [DummyJSON](https://dummyjson.com).
- Icons by [Lucide](https://lucide.dev).
- Brand names that appear in product data belong to their owners.

## Author

Built by **Malak Almasri**, front-end developer.

- GitHub: [@USERNAME](https://github.com/malakalmasri76)