# RetroBid Web

A Next.js frontend for RetroBid, an auction API for retro items. Visitors browse and filter auctions. Signed-in users list items, bid, follow their bids, and edit or withdraw their own listings until the first bid arrives.

Built with Next.js (App Router), React, Tailwind CSS, shadcn/ui, react-hook-form and next-themes.

## Getting started

Requirements: Node.js 22.18+ or 24+, and npm.

RetroBid Web needs the [RetroBid API](https://github.com/esiRonaldo/recap-projects/tree/main/recap-project-3). Both live in the same repository: the API in `recap-project-3`, the web app in `recap-project-4`.

### 1. Start RetroBid

```bash
git clone https://github.com/esiRonaldo/recap-projects.git
cd recap-projects/recap-project-3
npm install
cp .env.example .env
```

Fill in `JWT_SECRET` in `.env`, for example with `openssl rand -base64 32`. Then start the API:

```bash
npm run start:dev
```

The API runs on `http://localhost:4000`.

### 2. Start RetroBid Web

In a second terminal, from the `recap-projects` folder:

```bash
cd recap-project-4
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### 3. Demo data (optional)

With the API running, from `recap-project-4`:

```bash
node scripts/seed.mts
```

This creates the users `retro_rita`, `synth_sam` and `pixel_pete` with the password `retro-demo-password`, plus auctions and bids.

## Pages

| Page                 | Who can open it | What it shows                                                                                                                                                                                                                  |
| -------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                  | Everyone        | Open auctions, or ended ones with `?status=closed`. `?maxPrice=50` shows only auctions up to 50 euros                                                                                                                          |
| `/auctions/<id>`     | Everyone        | Details, bid history and a countdown. Price and bid count refresh every ten seconds while the auction is open. Signed-in users who are not the seller can bid. The seller can edit or withdraw the auction until the first bid |
| `/login`             | Everyone        | Sign-in form                                                                                                                                                                                                                   |
| `/register`          | Everyone        | Sign-up form. A new user is signed in right away                                                                                                                                                                               |
| `/auctions/new`      | Signed-in users | Form to list an item. Guests are sent to `/login`                                                                                                                                                                              |
| `/my-bids`           | Signed-in users | Every auction the user has bid on, with a Leading, Outbid, Won or Lost badge. Guests are sent to `/login`                                                                                                                      |
| `/api/auctions/<id>` | Everyone        | JSON with the current price and the number of bids. The auction page uses it to refresh                                                                                                                                        |

The header shows the time left in the session and a button for dark mode. Unknown paths show a not-found page, and a page that cannot reach RetroBid shows an error with a button that tries again. Signed-in users who open `/login` or `/register` land on `/`. The browser tab shows the page or auction title.

## Design decisions

- **The token lives in an httpOnly cookie.** After sign-in, the server stores the JWT from RetroBid in the cookie `retrobid_token`. JavaScript in the browser cannot read it, so a script injected into the page cannot steal it. Only the Next.js server reads it and sends it to RetroBid as `Authorization: Bearer <token>`.
- **One service module for RetroBid.** `lib/retrobid.ts` sends every request through one private `request()` function, which adds the API address, the JSON body and the token, and reads RetroBid's error messages in one place. Expected failures come back as results such as `{ ok: false, status, message }`, so the server functions can turn each status into a message people understand.
- **The username comes from the token.** The header reads the username from the JWT payload instead of asking RetroBid on every page. It is only used for display. RetroBid checks the token's signature on every request that changes data.
- **RetroBid is only called from the server.** All requests go through `lib/retrobid.ts`, which is `server-only`. Forms call server functions in `lib/auth-actions.ts` and `lib/auction-actions.ts`. The API address and the token never reach the browser.
- **Client components only where the browser is needed.** Pages and the header are server components. Client components are the forms (validation with react-hook-form), the countdown and the session timer (update every second), the live price (asks every ten seconds while the tab is visible) and the dark mode button.
- **Reading from the browser goes through a route handler.** The live price asks `/api/auctions/<id>`, a route handler of this app, which calls `lib/retrobid.ts` on the server. Server functions are meant for changes and run one after another, so reading uses a route handler, and RetroBid stays hidden from the browser.
- **The filters live in the URL.** `/?status=closed&maxPrice=50` can be bookmarked and shared, the back button works, and the server reads it from `searchParams` before it renders the page. RetroBid filters by price, not JavaScript after loading.
- **Dark mode without a flash.** next-themes keeps the choice in `localStorage` and sets the `dark` class on `<html>` before the page is painted. All colors come from the shadcn/ui CSS variables in `app/globals.css`, so components need no `dark:` classes.

## Known limits

- **Expired tokens:** A token is valid for one hour and there is no refresh. The header shows the time left, but when it runs out, the next write or a visit to `/my-bids` sends the user to `/login`, and what they typed in a form is lost.
- **Sign out:** Sign out only deletes the cookie. RetroBid has no way to revoke a token, so a copied token stays valid until it expires.
- **Time zones:** All dates are shown in Berlin time (`Europe/Berlin`), because they are formatted on the server, which does not know where the user is. Only the countdown uses the user's own clock.
- **Data that changes while a page is open:** The auction page refreshes only the price and the number of bids. The bid history and the minimum in the bid form update after a reload or after your own bid, so a bid based on an old minimum is rejected with a message. When the countdown reaches zero, the page loads the ended auction by itself. The list and `/my-bids` show the state from when they were loaded.
