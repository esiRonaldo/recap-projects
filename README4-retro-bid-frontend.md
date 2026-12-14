# Recap Project 4 - Intro
Translate this file ↗
Learning Objectives
Load data from another server in server components, through one service module that only runs on the server
Keep filters in the URL, and handle loading, missing records and failures of the API with the special files of the App Router
Sign users in with server functions and keep their token in an httpOnly cookie
Validate forms with react-hook-form, send every write through a server function, and turn rejections of the API into messages people understand
Decide which parts of a page need the browser, and make only those client components
Build the interface with Tailwind CSS and shadcn/ui
Explain your design decisions in a README
Overview
RetroBid can take bids, enforce its rules and pick a winner, but so far only people with an API client can use it. In this recap, you give it a face: RetroBid Web, a Next.js app where visitors browse retro hardware, follow a bidding war and, once signed in, list their own items and place bids.

RetroBid Web has no database of its own. Every auction, bid and account is stored in RetroBid, and your Next.js server calls its API. Server components load the data and render finished pages, server functions send the writes. The browser never calls RetroBid directly, so it never sees the API’s address or a user’s token.

One topic is new: where the token lives between two requests. RetroBid hands it out at login, and your Next.js server keeps it in a cookie that scripts in the browser cannot read. Everything else comes from the Next.js chapter: routes and special files, server and client components, server functions, Tailwind and shadcn/ui, react-hook-form, and Zustand for one of the bonus tickets.

Use your own RetroBid from recap project 3 if you can. A frontend for your own API makes the stronger portfolio project, and where your API differs from the reference, adapting to it is part of the exercise. If your RetroBid is missing routes, the reference solution is available.

You work alone and from scratch, starting with create-next-app. The tickets describe what the app has to do and leave the how to you. Track your work in a GitHub repository from the first commit, and write down your decisions as you make them: in the last ticket, you turn them into a README.

# Recap Project 4 - Challenges
Translate this file ↗
The challenges are written as tickets: a short context, then a box with acceptance criteria, which describe what the result must do, and technical requirements, which set the conventions your implementation has to follow. Unlike in the sessions, there is no step-by-step help. Where a ticket has a typical stumbling block, a hint below the box explains it.

Read all core tickets once before you write code: signing in and bidding change what your service module and your header have to handle.

Anything the tickets do not fix is yours to decide, from the component structure to the look of the app. Note your decisions and shortcuts as you go: in the last core ticket, you turn them into your README.

The RetroBid API
RetroBid Web needs a running RetroBid. Use your own from recap project 3, or download the reference solution:

npx ghcd@latest wd-bootcamp/asd-challenges/tree/main/challenges/recap-project-4/retrobid retrobid

Next.js and NestJS both start on port 3000. Set PORT=4000 in the .env of RetroBid, so RetroBid runs on http://localhost:4000 and Next.js keeps port 3000. Point DATABASE_PATH to a new file as well: with an empty database, the numbers in the tickets match what you see.

The tickets rely on these routes, as the tickets of recap project 3 defined them:

Route	What RetroBid Web uses it for
POST /auth/register	Create an account
POST /auth/login	Get the access token
GET /auctions	The list, with ?status=open or ?status=closed
GET /auctions/:id	One auction with currentPriceInCents, bidCount, status, and winner
GET /auctions/:id/bids	The bid history, the highest first
POST /auctions	List an item
POST /auctions/:id/bids	Place a bid
your route for “my bids”	The bids of the signed-in user; the reference uses GET /me/bids
Where your RetroBid differs, for example in the route for your own bids or in the shape of the list after the pagination bonus, your service module adapts to it.

Set Up RetroBid Web
RetroBid has an API, but nothing to click on. RetroBid Web starts as an empty Next.js project that calls the API without revealing its address to the browser.

To have something to show, fill RetroBid with demo data. The script below only uses the HTTP API, so it works with every RetroBid that follows the routes in the table. Save it as scripts/seed.mts in your Next.js project and run node scripts/seed.mts while RetroBid is running. The .mts ending marks the file as an ES module, so Node.js runs it without a warning.

Seed script
// Fills a running RetroBid API with demo users, auctions, and bids.
// Run it with: node scripts/seed.mts
// It only uses the HTTP API, so it works with every backend that follows the RetroBid contract.

const apiUrl = process.env.RETROBID_API_URL ?? "http://localhost:4000";
const password = "retro-demo-password";

type Listing = {
  title: string;
  description: string;
  startingPriceInCents: number;
  endsInMinutes?: number;
};

async function request(path: string, body: unknown, token?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`${apiUrl}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  if (!response.ok && response.status !== 409) {
    throw new Error(
      `POST ${path} answered ${response.status}: ${await response.text()}`,
    );
  }
  return response.json();
}

async function signIn(username: string): Promise<string> {
  // 409 means the user exists from an earlier run, the login still works
  await request("/auth/register", { username, password });
  const { accessToken } = await request("/auth/login", { username, password });
  return accessToken;
}

async function list(token: string, listing: Listing): Promise<string> {
  const { endsInMinutes, ...fields } = listing;
  const endsAt = endsInMinutes
    ? new Date(Date.now() + endsInMinutes * 60_000).toISOString()
    : undefined;
  const auction = await request("/auctions", { ...fields, endsAt }, token);
  return auction.id;
}

async function bid(token: string, auctionId: string, amountInCents: number) {
  await request(`/auctions/${auctionId}/bids`, { amountInCents }, token);
}

const rita = await signIn("retro_rita");
const sam = await signIn("synth_sam");
const pete = await signIn("pixel_pete");

const c64 = await list(rita, {
  title: "Commodore 64 with 1541 Floppy Drive",
  description: "Breadbin C64, tested, with power supply and two joysticks.",
  startingPriceInCents: 12000,
});
const gameBoy = await list(rita, {
  title: "Game Boy Color, Atomic Purple",
  description: "Light scratches on the screen cover, battery cover included.",
  startingPriceInCents: 3500,
});
const synth = await list(sam, {
  title: "Roland Juno-106",
  description: "All six voices work. Serviced last year.",
  startingPriceInCents: 90000,
});
await list(sam, {
  title: "Polaroid SX-70",
  description:
    "Folding instant camera, leather in good shape. Film not included.",
  startingPriceInCents: 9000,
});
await list(pete, {
  title: "Sega Dreamcast with VMU",
  description: "European console, one controller, one VMU.",
  startingPriceInCents: 4500,
});
// These two end one minute after the seed, so you can test closed auctions
const atari = await list(rita, {
  title: "Atari 2600 Bundle",
  description: "Woody console with five cartridges.",
  startingPriceInCents: 2000,
  endsInMinutes: 1,
});
await list(pete, {
  title: "Walkman WM-2",
  description: "Needs a new belt.",
  startingPriceInCents: 1500,
  endsInMinutes: 1,
});

await bid(sam, c64, 12000);
await bid(pete, c64, 13500);
await bid(sam, gameBoy, 3500);
await bid(pete, synth, 95000);
await bid(sam, atari, 2000);
await bid(pete, atari, 2500);

console.log(
  `Seeded ${apiUrl}. Users retro_rita, synth_sam, and pixel_pete share the password "${password}".`,
);

Challenge
0/8
Set Up RetroBid Web
Acceptance criteria


npm run dev starts RetroBid Web on port 3000 while RetroBid runs on port 4000

The start page shows how many auctions are open right now, loaded from RetroBid

npm run build passes

The project is a repository on GitHub. .env.example is committed, .env.local is not.
Technical requirements


The project is set up as in the Next.js chapter, with Tailwind CSS and shadcn/ui

Cache Components stays off: pass --no-cache-components to create-next-app

The address of RetroBid comes from an environment variable that only the server reads

Every call to RetroBid goes through one service module, and that module imports server-only
Done when
Run the seed script against an empty database and reload the start page: it shows seven open auctions, and a minute later five.

Hint
If npm run build stops with Error occurred prerendering page "/" and fetch failed, Next.js tried to render the start page once at build time, because the page reads nothing from the request. With RetroBid running, the build passes, but the page then shows the count from the moment of the build until the next build. With await connection() from next/server before loading the data, Next.js renders the page for every request. A page that reads cookies or search parameters is rendered for every request anyway.

Browse Auctions
Visitors come to find something to bid on. They want to see what is still open, what it costs right now, and when it ends. Some also want to check what similar items sold for.

Challenge
0/7
Browse Auctions
Acceptance criteria


The start page lists the open auctions, the one that ends soonest first. Each one shows its title, the seller, the current price in euros (€135.00 for 13500 cents), the number of bids, and when it ends.

A switch shows the ended auctions instead, the latest end first, at /?status=closed. Each ended auction shows its winner, or that nobody bid.

Reloading or sharing /?status=closed shows the ended auctions again. Any other status, such as /?status=foo, shows the open ones.

While the list loads, the page shows a loading state. An empty list shows a message instead of an empty page.
Technical requirements


The page is a server component and loads the auctions through your service module

The filter lives in the URL and is read from searchParams, not from component state

Prices stay in cents until they are formatted for display
Done when
A minute after the seed, the start page shows five open auctions with the Commodore 64 at €135.00, and the ended ones show the Atari 2600 Bundle won by pixel_pete and the Walkman WM-2 without bids.

Hint
searchParams works like params: the page receives it as a Promise in its props. Each value is string | string[] | undefined, because a URL can repeat a parameter. If /?status=foo shows an error, the value went to RetroBid unchecked, and RetroBid answered 400. The page.js reference shows the type.

Auction Details
Before they bid, people want the full description, the bids so far, and how much time is left.

Challenge
0/7
Auction Details
Acceptance criteria


Every auction in the list links to /auctions/<id>. The page shows the title, the description, the seller, the starting price, the current price, and the end.

The bid history lists bidder, amount, and time, the highest bid first. An auction without bids says so.

An open auction shows the time left and counts down every second without a reload. An ended auction shows its winner, or that it ended without bids.

An unknown ID and an ID that is not a UUID, such as /auctions/abc, show a not-found page with a link back to the list

If RetroBid does not answer, the page shows an error with a button that tries again
Technical requirements


A missing auction goes through notFound(), every other failure through error.tsx

page.tsx stays a server component, and the countdown is a client component of its own
Done when
The Commodore 64 shows two bids, the highest first, and its countdown changes every second. /auctions/abc shows the not-found page. With RetroBid stopped, the auction page shows the error page, and “Try again” loads the auction once RetroBid is back.

Hint
If the dev overlay reports Hydration failed because the server rendered text didn't match the client, the server rendered the countdown a moment before the browser hydrated it, and the seconds differ. React then throws away the server HTML of that part. Text that depends on the current time is the documented case for suppressHydrationWarning on the element that contains it.

Hint
If “Try again” keeps showing the error after RetroBid is back, the button calls reset(). reset() renders the page again without fetching the data. retry(), the other function that error.tsx receives, fetches the data and renders again.

Sign Up and Sign In
Browsing works for everyone, but bidding and selling need an account. People expect to sign up on the site itself, to see that they are signed in, and to sign out on a shared computer.

Challenge
0/7
Sign Up and Sign In
Acceptance criteria


/register creates an account and signs the new user in right away. A taken username shows a message. A password with fewer than 15 characters shows a message before anything is sent to RetroBid.

/login signs a user in. A wrong password and an unknown username show the same message.

On every page, signed-in users see their username and a button to sign out, and guests see links to sign in and to sign up

A session survives a reload and ends after one hour, together with RetroBid’s token
Technical requirements


The token is stored in an httpOnly cookie, never in localStorage or in component state

Signing up, signing in, and signing out run in server functions

The service module sends the token to RetroBid as Authorization: Bearer <token>
Done when
Sign up a new user and reload: the header still shows the name, and document.cookie in the browser console does not contain the token. Sign out, then sign in with a wrong password: the form shows the message.

Hint
RetroBid has no route that returns the current user. Either remember the username when the user signs in, or read it from the token: the part between the two dots is JSON, encoded with Base64URL, and Buffer.from(part, "base64url").toString() decodes it. Without RetroBid’s secret, the Next.js server cannot check the signature, so the name is good for display only. Write down which way you chose, and why.

List an Item
Sellers want to list an item without an API client. They think in euros, not in cents, and they want to know what is wrong with the form before they send it.

Challenge
0/6
List an Item
Acceptance criteria


Signed-in users reach /auctions/new from the header. Guests who open the page land on /login.

The form asks for a title (up to 120 characters), a description (up to 2000 characters), a starting price in euros, and an optional end. Missing, too long, or invalid values show a message at the field, without a request to RetroBid.

A starting price of 19.99 becomes 1999 cents. An end in the past shows a message. Without an end, the auction runs for three days.

After sending, the user lands on the page of the new auction, and the list shows it
Technical requirements


react-hook-form, with rules that match the rules of RetroBid

A server function creates the auction. If RetroBid rejects it anyway, the form shows RetroBid’s reason.
Done when
As retro_rita, list a Nintendo 64 for 80.50 euros without an end: you land on its page, which shows €80.50 and about three days left.

Hint
The value of an <input type="datetime-local"> has no time zone, for example 2026-12-20T18:00. new Date() reads it as local time, and on the server, local time is the time zone of the server. Turn it into an ISO string in the browser, where the user’s time zone is known, and send that.

Place a Bid
Bidding is what RetroBid is for. Bidders need to know the minimum, and when someone else was faster, they need to know why their bid failed.

Challenge
0/7
Place a Bid
Acceptance criteria


On an open auction of another seller, signed-in users see a bid form with the minimum bid: the starting price while there are no bids, otherwise one cent above the current price

A bid below the minimum shows a message without a request to RetroBid

After a successful bid, the price, the number of bids, and the history update without a reload, and the form is empty again

If RetroBid rejects the bid, for example because someone bid more in the meantime or the auction has ended, the form says why

Guests see a link to sign in instead of the form. Sellers see no form on their own auctions.
Technical requirements


A server function places the bid and revalidates the auction page

The status code of RetroBid’s answer decides the message, not a generic “something went wrong”
Done when
As pixel_pete, open the Game Boy Color in two tabs. Bid 40 euros in the first tab: the price changes to €40.00. Bid 36 euros in the second: the form explains that the bid is too low.

Hint
After a rejected bid, the second tab still shows the old minimum. Revalidate the auction page in the error case too, and the page shows the new price together with the message.

My Bids
Active bidders follow several auctions at once and lose track of where they are still in the lead.

Challenge
0/4
My Bids
Acceptance criteria


/my-bids lists every auction the user has bid on, with its title linked to the auction, the user’s highest bid, the current price, the end, and a badge: Leading, Outbid, Won, or Lost

Signed-in users reach the page from the header. Guests who open it land on /login.

If RetroBid no longer accepts the token and answers 401, the user lands on /login instead of an error page
Technical requirements


The page loads the list from your route for “my bids”, through the service module
Done when
pixel_pete sees the Commodore 64 and the Roland Juno-106 as Leading and the Atari 2600 Bundle as Won. synth_sam sees the Commodore 64 as Outbid and the Atari 2600 Bundle as Lost.

A README for Your Portfolio
Someone opens your repository on GitHub: a recruiter, a future team lead, or you in six months. RetroBid Web does not work without the API, so they also need to know how to get RetroBid running next to it.

Challenge
0/5
A README for Your Portfolio
Acceptance criteria


A developer who has never seen the project starts RetroBid and RetroBid Web from fresh clones by following the README, which links to your RetroBid repository

The README lists the pages and who can open them

At least three design decisions with their reasons, for example where the token lives, how the app knows the username, which parts are client components, or why the filter lives in the URL

A section names known limits of RetroBid Web, for example around expired tokens, time zones, or data that changes while a page is open
Technical requirements


.env.example is committed and lists every variable the app needs
Done when
Clone your repository into a new folder, follow only the README, and sign in.

Hint
If git status never lists .env.example, the .gitignore from create-next-app excludes every file that starts with .env. Add the line !.env.example below that rule.

Bonus: Watchlist
Some visitors want to keep an eye on an auction before they decide to bid, without signing in first.

Challenge
0/6
Watchlist
Acceptance criteria


Every auction card and every auction page has a button to watch the auction and to stop watching it

The header shows how many auctions are on the watchlist

/watchlist shows the watched auctions with their current price and status, also for guests

The watchlist survives a reload. An auction that its seller withdrew disappears from it.
Technical requirements


A Zustand store with persist keeps the IDs in the browser

Client components load the current data from a route handler of your app, not from RetroBid
Done when
Watch two auctions as a guest, reload /watchlist: both are there with their current prices.

Hint
If the build stops with You're importing a module that depends on "server-only" into a React Client Component module, a client component imports your service module. That is the protection working: the client component has to ask a route handler, and the route handler calls the service module.

Bonus: Live Price
During the last minutes of an auction, bidders keep reloading the page to see whether someone outbid them.

Challenge
0/3
Live Price
Acceptance criteria


While an auction is open, its page updates the current price and the number of bids every ten seconds without a reload

Once the user leaves the page, the requests stop
Technical requirements


A client component asks a route handler of your app for the current data
Done when
Open an auction, then bid on it as another user through your API client: within ten seconds, the page shows the new price.

Hint
A server function would return the data too, but Next.js runs server functions one after another and documents them for changing data. For reading, a route handler fits better.

Bonus: Manage Your Listings
Sellers make typos, and sometimes an item breaks before anyone bids. RetroBid lets them fix the text or withdraw the auction until the first bid arrives.

Challenge
0/4
Manage Your Listings
Acceptance criteria


On their own auction without bids, sellers can change the title and the description, and withdraw the auction

After a withdrawal, the seller lands on the list, and the auction page shows the not-found page

If someone bid in the meantime, the seller sees why the change failed
Technical requirements


Server functions call PATCH /auctions/:id and DELETE /auctions/:id
Done when
As synth_sam, change the title of the Polaroid SX-70, then withdraw it: the list no longer shows it. The Roland Juno-106 already has a bid, so its page offers neither.

Bonus: Price Filter
Visitors with a budget do not want to scroll past a synthesizer for 950 euros.

Challenge
0/3
Price Filter
Acceptance criteria


Visitors set a maximum price in euros, and the list shows only auctions whose current price is at most that amount

The filter combines with open and ended auctions and survives a reload
Technical requirements


The maximum price lives in the URL, and RetroBid filters, not JavaScript after loading
Done when
With a maximum of 50 euros, the open auctions show the Game Boy Color and the Sega Dreamcast, but not the Roland Juno-106.

Bonus: Dark Mode Toggle
A marketplace for retro hardware is used late at night as well.

Challenge
0/3
Dark Mode Toggle
Acceptance criteria


A button in the header switches between light and dark mode

The choice survives a reload, and the page does not flash in the wrong mode while it loads
Technical requirements


The colors come from the CSS variables of shadcn/ui, not from extra dark: classes on every component
Done when
Switch to dark mode and reload: the page loads dark right away.

# Recap Project 4 - Auth with Cookies
Translate this file ↗
After a successful login, RetroBid returns an access token, and every protected route expects that token in the Authorization header. In your API client, you pasted it in by hand. A web app has to keep the token between requests, and the obvious place is localStorage. With Next.js, the browser does not need the token at all. It goes into an httpOnly cookie: the browser stores the cookie and sends it with every request, but no script on the page can read it.

The Token Cookie
The two places differ in who can read the token and who sends requests to RetroBid:

 	Token in localStorage	Token in an httpOnly cookie
Who can read it	every script on the page, injected ones included	only the Next.js server
Who calls RetroBid	the browser, so the API URL is public and RetroBid needs CORS	the Next.js server
Who adds the Authorization header	your client code, in every component that fetches	one service module on the server
With the cookie, the browser sends every request to your Next.js app, and only the server calls RetroBid:

Browser --(cookie)--> Next.js server --(Authorization: Bearer <token>)--> RetroBid

httpOnly only hides the token from scripts. If someone manages to inject a script into your page, that script can still click buttons in the user’s name. It just cannot copy the token and use it from another machine.

Reading a Cookie with cookies()
cookies() from next/headers gives you the cookies of the current request. It is async, and it works in server components, server functions and route handlers. Wrap the access in a small module, so the cookie name is defined once:

import "server-only";
import { cookies } from "next/headers";

const TOKEN_COOKIE = "retrobid_token";

export async function getToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(TOKEN_COOKIE)?.value;
}

import "server-only" makes the build fail when a client component imports this module, so browser code cannot call getToken(). A server component can still pass the token to a client component as a prop, and server-only does not catch that. Your service layer calls getToken() and adds the header before it calls fetch:

const token = await getToken();
const headers = new Headers({ "Content-Type": "application/json" });
if (token) {
  headers.set("Authorization", `Bearer ${token}`);
}

Reading cookies also changes how Next.js renders a route. Without request data, next build renders a page once and serves that result to everyone. A page that reads cookies is rendered for every request instead, which is what you want for a site header that shows who is signed in.

Setting and Deleting the Cookie
The login happens in a server function, and that is also where the cookie is set:

export async function startSession(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
  });
}

export async function endSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(TOKEN_COOKIE);
}

The options control who can read the cookie and when the browser sends it:

Option	Value	Effect
httpOnly	true	document.cookie in the browser does not see the cookie
secure	true in production	HTTPS only. npm run dev serves plain HTTP, so it stays off there
sameSite	"lax"	Requests from other sites carry it only when the user follows a link
path	"/"	Every page of the app receives it
maxAge	3600	The cookie expires after one hour, like RetroBid’s token
set and delete only work in server functions and route handlers. The browser receives a cookie in the Set-Cookie header of a response. Next.js streams the HTML of a server component while it renders, and HTTP allows no new headers once streaming has started. A call to set during rendering stops with Cookies can only be modified in a Server Action or Route Handler.

Redirecting with redirect()
After the login, the user should land on another page. redirect() from next/navigation does that in server components and server functions. It works by throwing a special error that Next.js catches, and that makes it easy to swallow by accident:

✗ Avoid The catch block also catches the redirect and reports a failed login

export async function signIn({
  username,
  password,
}: Credentials): Promise<ActionResult> {
  try {
    const token = await login(username, password);
    await startSession(token);
    redirect("/");
  } catch {
    return { ok: false, error: "Invalid username or password." };
  }
}

✓ Prefer Redirect after the try block

export async function signIn({
  username,
  password,
}: Credentials): Promise<ActionResult> {
  try {
    const token = await login(username, password);
    await startSession(token);
  } catch {
    return { ok: false, error: "Invalid username or password." };
  }
  redirect("/");
}

In the first version, the cookie is already set when the redirect is caught. signIn returns the error object instead of redirecting, so the form reports a failed login for a user who is signed in.

Pages for Signed-In Users
A page that only makes sense with an account checks for the token while it renders and sends guests to the login:

export default async function NewAuctionPage() {
  const token = await getToken();
  if (!token) {
    redirect("/login");
  }

  return <NewAuctionForm />;
}

This check only decides what the page shows. RetroBid checks the token again on every protected request, and only that check protects the data. A token can also stop working before the cookie disappears, for example when RetroBid restarts with a different JWT_SECRET. When RetroBid answers with 401, send the user to the login page, the same as for a missing cookie. A page cannot delete the stale cookie while it renders, but the next login overwrites it.

📝A proxy.ts file (called Middleware before Next.js 16) runs before every request and can redirect whole groups of routes at once. For a handful of pages, a check in each page is easier to follow, and the Next.js docs recommend keeping the checks that protect data close to the data anyway.

