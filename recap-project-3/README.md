# RetroBid

A REST API for online auctions of retro items. Users register, list items, and bid on other users' auctions.

Built with NestJS, TypeORM and SQLite.

## Getting started

Requirements: Node.js 20.19+, 22.13+ or 24.11+, and npm.

The repository holds several projects. RetroBid lives in `recap-project-3`:

```bash
git clone https://github.com/esiRonaldo/recap-projects.git
cd recap-projects/recap-project-3
npm install
cp .env.example .env
```

Fill in `JWT_SECRET` in `.env`. The server refuses to start while it is empty. You can create one with:

```bash
openssl rand -base64 32
```

Start the server:

```bash
npm run start:dev
```

The API runs on `http://localhost:4000`. Port 4000 keeps port 3000 free for RetroBid Web (`recap-project-4`), which calls the API on port 4000. The SQLite file is created at `DATABASE_PATH` on the first start.

## Environment variables

| Name            | Example            | Description                       |
| --------------- | ------------------ | --------------------------------- |
| `PORT`          | `4000`             | HTTP port                         |
| `DATABASE_PATH` | `data/demo.sqlite` | Path of the SQLite file           |
| `JWT_SECRET`    | –                  | Secret used to sign access tokens |

## Scripts

| Command              | Description                                                                       |
| -------------------- | --------------------------------------------------------------------------------- |
| `npm run start:dev`  | Start in watch mode                                                               |
| `npm run build`      | Compile to `dist/`                                                                |
| `npm run start:prod` | Run the compiled app from `dist/`                                                 |
| `npm run check`      | Type-check without building                                                       |
| `npm run lint`       | Lint with oxlint                                                                  |
| `npm test`           | Run unit tests                                                                    |
| `npm run test:cov`   | Run unit tests with a coverage report                                             |
| `npm run test:e2e`   | Run end-to-end tests against an in-memory database (needs `JWT_SECRET` in `.env`) |

## Routes

Every route needs a token unless it is marked "no". Send it as `Authorization: Bearer <accessToken>`.

| Method | Path                 | Token | Sample body                                                                               |
| ------ | -------------------- | ----- | ----------------------------------------------------------------------------------------- |
| POST   | `/auth/register`     | no    | `{ "username": "ada", "password": "ada-password-12345" }`                                 |
| POST   | `/auth/login`        | no    | `{ "username": "ada", "password": "ada-password-12345" }`                                 |
| POST   | `/auctions`          | yes   | `{ "title": "Game Boy", "description": "Works, with box", "startingPriceInCents": 4999 }` |
| GET    | `/auctions`          | no    | –                                                                                         |
| GET    | `/auctions/:id`      | no    | –                                                                                         |
| POST   | `/auctions/:id/bids` | yes   | `{ "amountInCents": 5000 }`                                                               |
| GET    | `/auctions/:id/bids` | no    | –                                                                                         |
| PATCH  | `/auctions/:id`      | yes   | `{ "title": "Game Boy (boxed)" }`                                                         |
| DELETE | `/auctions/:id`      | yes   | –                                                                                         |
| GET    | `/me/bids`           | yes   | –                                                                                         |

`endsAt` is optional and must be a date in the future. Without it, the auction ends three days after it was created.

The first bid must reach the starting price, and every further bid must be higher than the highest bid so far. A bid below that minimum or on an ended auction answers 409, a bid on your own auction 403, and a bid on an unknown auction 404. `GET /auctions/:id/bids` lists the bids with the highest first.

`GET /auctions` lists open auctions, the one that ends soonest first. `?status=closed` lists ended auctions, the one that ended latest first, and `?maxPriceInCents=5000` keeps only auctions whose current price is at most 5000 cents. Both parameters combine. Every auction shows `status`: `"open"` before `endsAt`, `"closed"` from then on.

Only the seller can change or withdraw an auction, and only before the first bid. `PATCH /auctions/:id` accepts `title`, `description` or both; any other field answers 400. `DELETE /auctions/:id` answers 204. Anyone but the seller gets 403, an auction with bids 409, and an unknown auction 404.

Every auction shows `winner`: the username of the highest bidder once the auction has ended, otherwise `null`. An ended auction without bids has no winner. `GET /me/bids` lists every auction the logged-in user has bid on, once each, with the auction's `auctionId`, `title`, `currentPriceInCents` and `endsAt`, the user's highest bid as `myHighestBidInCents`, and `status`: `"leading"` or `"outbid"` while the auction is open, `"won"` or `"lost"` after it ended. Open auctions come first, ending soonest first, then ended auctions, most recently ended first. Without a token it answers 401.

## Request lifecycle

Every request passes the same steps in this order:

```text
HTTP request
   │
   ▼
① Guard (AuthGuard, global)        checks the token; missing or invalid: 401
   │                                request.user = { sub, username }
   ▼
② Pipes (ValidationPipe, global)   checks body and query against the DTO; invalid: 400
   │   ParseUUIDPipe (on :id)       :id is not a UUID: 400
   ▼
③ Controller                       @Body, @Param, @Query and @CurrentUser are ready
   │
   ▼
④ Service                          checks the rules; throws NotFoundException, ...
   │
   ▼
⑤ Repository and database          TypeORM builds the SQL query
   │
   ▼
⑥ Response DTO                     only the allowed fields (no passwordHash)
   │
   ▼
⑦ JSON response                    @Post: 201, others: 200, @HttpCode(204) for DELETE

An exception thrown at any step → Nest's built-in exception filter → JSON response with the matching status code
```

Because the guard runs before the pipes, a request without a token answers 401 even when its body is also invalid.

## Design decisions

- **Every route is protected by default.** One global guard (`APP_GUARD`) checks the JWT on every request, and public routes opt out with `@Public()`. A forgotten decorator fails closed with 401 instead of leaving a route open.
- **Login errors look the same.** A wrong password and an unknown username both answer 401 with the same message, so the API does not reveal which usernames exist.
- **Responses come from DTOs, not entities.** The response lists the allowed fields, so `passwordHash` and any future internal column cannot leak by accident.
- **IDs are UUIDs.** They cannot be guessed and do not reveal how many users exist.
- **Validation runs as `APP_PIPE`.** It is registered in `AppModule` instead of `main.ts`, so e2e tests that start from `AppModule` validate bodies the same way as the running server. Unknown fields in a body answer 400.
- **Prices are whole cents.** `4999` instead of `49.99`, because floating point numbers cannot store most decimal fractions exactly (`0.1 + 0.2 !== 0.3`).
- **The seller comes from the token, never from the body.** A client cannot list an item in someone else's name, and a `seller` field in the body answers 400.
- **Bad IDs fail early.** An ID that is not a UUID answers 400 before the database is queried. A valid but unknown ID answers 404.
- **The auction stores its current price.** `currentPriceInCents` and `bidCount` are columns of the auction, and every bid updates them in the same transaction that saves the bid, so both writes succeed or neither does. The price filter is then a plain `LessThanOrEqual()`. Computing the price from the bids instead would need a join, `GROUP BY` and `COALESCE(MAX(bid.amountInCents), auction.startingPriceInCents)` in `HAVING` on every list request. The cost: the two columns must only change together with a bid.
- **Status is computed, not stored.** `status` compares `endsAt` with the current time on every response, and the list filter applies the same rule in SQL. A stored status would need a scheduled job to switch it when an auction ends.
- **Ownership is checked in the service.** The service loads the auction first and then compares its seller with the user from the token. A guard runs before the auction is loaded, so it could not tell an unknown auction (404) from someone else's (403). One private method, `findEditable`, holds the checks for both `PATCH` and `DELETE`.
- **Edits load, merge and save.** `repository.update()` fails when there is nothing to update, so an empty body `{}` would answer 500. Loading the auction, merging the changes and saving it answers 200.
- **`null` is not a missing field.** `@IsOptional()` lets `null` through, and `"title": null` would reach a `NOT NULL` column and answer 500. The update DTO validates every field that is not `undefined`, so `null` answers 400.
- **Rules are checked in a fixed order.** Unknown auction (404), own auction (403), then ended auction or amount too low (409). Not being allowed to bid wins over a wrong amount.
- **The database checks the bid.** One `UPDATE … WHERE` checks the end time and the minimum and stores the new price in the same statement. Of two equal bids that arrive at the same moment, only the first still matches the `WHERE`, so the second answers 409. When no row changed, the service cannot tell a late bid from a low one, so both share one message.
- **Bids live in the auctions module.** Their routes are nested under `/auctions/:id/bids` and every rule needs the auction, so one module keeps them together without a circular import.
- **My bids live at `/me/bids`.** The user comes from the token, so the path needs no user ID and nobody can ask for someone else's list. `/auctions/me/bids` would clash with `/auctions/:id/bids`: `me` is not a UUID and would answer 400.
- **The auction stores its leading bidder.** `leadingBidder` changes in the same transaction as the price, like `currentPriceInCents` and `bidCount`. `winner` and the status in `/me/bids` are not stored: they combine the leading bidder with `endsAt` on every request, so nothing has to change when an auction ends. Without the column, every response would need the highest bid per auction from the bids table.
- **My bids are grouped in code.** One query loads the user's bids with their auction and its leading bidder, highest first, and the first bid per auction is kept. A `GROUP BY` query with `MAX()` would return fewer rows, but as raw results without types.

## Known limits

- **Schema sync:** `synchronize: true` creates tables from the entities. A production app would use migrations.
- **Duplicate usernames under load:** the service checks the name before saving. If two registrations for the same name arrive at the same moment, both pass the check, and the database `UNIQUE` constraint rejects the second one with 500 instead of 409.
- **Login timing:** an unknown username skips the password check, so it answers slightly faster than a wrong password.
- **No token revocation:** a token stays valid until it expires after one hour. There is no logout or refresh token.
- **Text lengths:** SQLite does not enforce `varchar` lengths, so the DTO validation is the only check for the 120 and 2000 character limits.
- **No pagination:** `GET /auctions` and `GET /me/bids` return every matching entry in one response, and `/me/bids` loads all of the user's bids to pick the highest per auction.
- **Ended auctions without bids:** a seller can still edit or withdraw an auction after it ended, as long as nobody has bid on it.
- **Hard delete:** withdrawing removes the row, so there is no history of withdrawn auctions.
