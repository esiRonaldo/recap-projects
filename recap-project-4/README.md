# RetroBid Web

A Next.js frontend for RetroBid, an auction API for retro items. Visitors browse auctions. Signed-in users list items, bid, and follow their bids.

Built with Next.js (App Router), React, Tailwind CSS, shadcn/ui and react-hook-form.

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

| Page             | Who can open it | What it shows                                                                                             |
| ---------------- | --------------- | --------------------------------------------------------------------------------------------------------- |
| `/`              | Everyone        | Open auctions, or ended ones with `?status=closed`                                                        |
| `/auctions/<id>` | Everyone        | Details, bid history and a countdown. Signed-in users who are not the seller can bid while it is open     |
| `/login`         | Everyone        | Sign-in form                                                                                              |
| `/register`      | Everyone        | Sign-up form. A new user is signed in right away                                                          |
| `/auctions/new`  | Signed-in users | Form to list an item. Guests are sent to `/login`                                                         |
| `/my-bids`       | Signed-in users | Every auction the user has bid on, with a Leading, Outbid, Won or Lost badge. Guests are sent to `/login` |

## Design decisions

- **The token lives in an httpOnly cookie.** After sign-in, the server stores the JWT from RetroBid in the cookie `retrobid_token`. JavaScript in the browser cannot read it, so a script injected into the page cannot steal it. Only the Next.js server reads it and sends it to RetroBid as `Authorization: Bearer <token>`.
- **The username comes from the token.** The header reads the username from the JWT payload instead of asking RetroBid on every page. It is only used for display. RetroBid checks the token's signature on every request that changes data.
- **RetroBid is only called from the server.** All requests go through `lib/retrobid.ts`, which is `server-only`. Forms call server functions in `lib/auth-actions.ts` and `lib/auction-actions.ts`. The API address and the token never reach the browser.
- **Client components only where the browser is needed.** Pages are server components. Only the forms (validation with react-hook-form) and the countdown (updates every second) are client components.
- **The filter lives in the URL.** `/?status=closed` can be bookmarked and shared, the back button works, and the server reads it from `searchParams` before it renders the page.

## Known limits

- **Expired tokens:** A token is valid for one hour and there is no refresh. When it expires, the next write or a visit to `/my-bids` sends the user to `/login`, and what they typed in a form is lost.
- **Sign out:** Sign out only deletes the cookie. RetroBid has no way to revoke a token, so a copied token stays valid until it expires.
- **Time zones:** All dates are shown in Berlin time (`Europe/Berlin`), because they are formatted on the server, which does not know where the user is. Only the countdown uses the user's own clock.
- **Data that changes while a page is open:** The auction page does not refresh by itself. Other users' bids appear after a reload or after your own bid. When the countdown reaches zero, the bid form stays until a reload, and RetroBid then rejects the bid with a message.
