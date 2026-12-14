# Murree Hills Resort — Hospitality & AI Booking Platform (Demo)

A frontend-only prototype of a modern booking platform for a boutique mountain resort in Murree, Pakistan. It is built to demonstrate the full guest, front-desk and management experience to stakeholders. **There is no backend:** all data lives in the browser's `localStorage`.

> **Demo prototype.** No real payments are taken or processed, and no emails or WhatsApp messages are sent. The demo credentials are not real security.

## Quick start

Requires Node.js 20.19+ (or 22.12+).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build locally
npm run lint
```

No environment variables, API keys or secrets are needed.

## Demo accounts

All three accounts use the password **`Demo123!`**. On the sign-in page you can click an account card to fill in the form. Signed-in users can also use **Switch demo role** to change role in one click.

| Role | Email | Lands on |
| --- | --- | --- |
| Administrator | `admin@murree.demo` | `/admin` |
| Receptionist | `reception@murree.demo` | `/reception` |
| Customer | `customer@murree.demo` | `/account/bookings` |

New customer accounts can also be registered. They are stored only in this browser.

**Resetting data:** go to Admin → Settings → *Reset demo data*. Clearing site data for the origin also works.

## Features

### Public website
- **Home:** the "Escape to the Mountains" hero, with the booking widget above the fold. Below it:
  - why stay with us, rooms, packages and experiences
  - gallery preview, reviews, statistics and FAQ
  - a call to action
- **Rooms:** filters for price, guests, room type and amenities. Each room has a detail page with gallery, amenities, policies and a sticky booking panel.
- **Packages:** five packages. Each one deep-links into the booking flow at its package rate.
- **Gallery:** categories and a keyboard-accessible lightbox.
- **About** and **Contact** pages. Contact has a form (simulated submission), an embedded map and a WhatsApp link.

### Three-step booking flow
- **Steps:** (1) dates and guests, (2) choose an available room, (3) guest details and payment method.
- **Bookmarkable state:** search state is kept in the URL (`/book?checkIn=…&checkOut=…&adults=…&step=…`), so a refresh or a shared link returns to the same step.
- **Availability:** rooms are checked night by night against inventory. Overlapping bookings cannot exceed the number of units. The check runs again at submit time, so two tabs cannot double-book the last room.
- **Validation:** past dates, check-out before check-in, the maximum stay length, room capacity and the guest form.
- **Pricing:** shown in PKR as the nightly rate × nights × rooms, plus a 5% service charge and 16% GST.
- **Payment options:** *Pay at property*, or *Online (demo)*. The online option is clearly labelled as simulated.
- **Confirmation:** an `MH-XXXXXX` reference and a success page. Simulated confirmation notifications are created for guest and staff.

### Customer account
- My Bookings, with upcoming, past and cancelled tabs.
- A booking detail page with a demo cancellation request (cancellation is approved by staff).
- Profile.

### Mountain Concierge (AI chatbot, simulated)
- Rule-based replies about rooms, prices, availability, packages, local attractions, directions and policies.
- Suggested questions, a typing indicator and action buttons that link into the site.
- Remembers the party size within a conversation, and keeps history in `localStorage`.
- **LLM-ready:** `src/services/chatbotService.js` exposes `setConciergeProvider(fn)`. A provider is an object with an async `reply(history, context)` method that returns the same reply shape as the built-in rule-based provider, so a real model can be connected (through a backend proxy) without touching the UI.

### Admin dashboard (`/admin`)
- **Overview:** KPIs, revenue trend, booking sources, monthly trends, a 14-day occupancy forecast and an activity log.
- **Bookings:** search, filters, a detail dialog, status actions and CSV export.
- **Rooms & inventory:** edit rates and inventory, activate or deactivate rooms.
- **Packages,** **Customers** (with booking history) and **Payments** (demo transactions, refunds labelled as simulated).
- **Analytics,** **Settings** (hotel info, taxes, policies, data reset) and **Notifications.**

### Reception desk (`/reception`)
- Today's arrivals, departures, current guests and pending confirmations, with one-click check-in and check-out.
- Search by reference or guest name.
- Room availability grid.
- Manual reservation form for walk-in, phone and WhatsApp bookings, with a live inventory check.

### Roles and guards
- Route guards redirect signed-out users to sign-in and return them to the page they asked for afterwards.
- Signed-in users without access see an "area for another role" page.
- Admins can also use the reception desk.

### Notifications
- In-app notification bell, filtered by role and by customer.
- Every outbound channel is labelled *Email (simulated)* or *WhatsApp (simulated)*.

## Mock data

| Data | Count |
| --- | --- |
| Room types | 5: Deluxe PKR 18,000, Executive 25,000, Family 32,000, Cottage 38,000, Villa 55,000 per night |
| Packages | 5 |
| Customers | 10 |
| Seed bookings | 29 |
| Reviews | 10 |
| Notifications | 11 |
| Analytics history | 12 months |

- Seed bookings are generated **relative to today's date**, so arrivals, departures and in-house guests are always populated whenever the demo is opened.
- **Seed vs demo-created data:** every booking has an `origin` field.
  - `seed` marks mock data.
  - `customer` and `staff` mark bookings made during the demo. The dashboards show these with a **new** badge, and booking details say which kind a booking is.

## Architecture

```
src/
  components/   ui/ (shadcn-style primitives), layout/, booking/, rooms/, home/,
                chatbot/, dashboard/, common/
  context/      AuthContext (demo session, role switching), UIContext (chat panel)
  data/         mock*.js seed data, images.js, siteContent.js
  hooks/        useQuery (async services + live refresh), useDocumentTitle, …
  layouts/      PublicLayout, DashboardLayout
  pages/        public/, auth/, customer/, admin/, receptionist/
  services/     db.js (localStorage), *Service.js (async API-shaped functions)
  utils/        dates, pricing, format, bookingParams, cn
```

- **Swap-ready services.** Pages call async functions in `src/services/*` (for example `createBooking`, `searchAvailability`, `getBookings`), never `localStorage` directly. The services add a little simulated latency. To connect a real backend, change those function bodies to `fetch` calls; the components do not need to change.
- **Live updates.** Every write dispatches a `murree:data-changed` event, and `useQuery` re-fetches in response, so dashboards update immediately. Changes in other tabs are picked up as well.
- **Seeding.** `seedIfNeeded()` seeds on first load. When seed data changes, bump `SCHEMA_VERSION` in `src/services/db.js` so existing browsers reseed.
- **Business rules** live in the services, not in the UI:
  - availability per night
  - the booking status state machine (`canTransition`)
  - server-style re-validation in `createBooking`
- **Code splitting.** The account and dashboard areas are lazy-loaded, and Recharts is in its own chunk.

### Stack
- React 19 and Vite, written in JavaScript.
- Tailwind CSS v4, with the theme tokens in `src/index.css`.
- shadcn-style components, React Router, lucide-react, Recharts, React Hook Form, Framer Motion and sonner.

## Deploying to Vercel

1. Push this folder to a Git repository and import it in Vercel. You can also run `npx vercel` from the folder.
2. Vercel detects Vite automatically: build command `npm run build`, output directory `dist`.
3. `vercel.json` rewrites every path to `index.html`, so deep links such as `/rooms/luxury-mountain-villa` or `/admin/bookings` work on refresh.

No environment variables are needed.

## Production notes (not in scope for this prototype)

- Real authentication, with server-side sessions and hashed passwords.
- A database with transactional availability locking.
- A payment gateway such as JazzCash, Easypaisa or a card processor.
- Email and WhatsApp Business API integrations.
- An LLM provider behind a server proxy, with no keys in the browser.
- Images are served from Unsplash. Self-host or license them for production.
