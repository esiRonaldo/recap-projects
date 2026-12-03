# RetroBid

A REST API for online auctions of retro items. Users register, list items, and bid on other users' auctions.

Built with NestJS, TypeORM and SQLite.

## Getting started

Requirements: Node.js and npm.

```bash
npm install
cp .env.example .env
```

Fill in `JWT_SECRET` in `.env`, for example with the output of:

```bash
openssl rand -base64 32
```

Start the server:

```bash
npm run start:dev
```

The API runs on `http://localhost:3000`. The SQLite file is created at `DATABASE_PATH` on the first start.

## Environment variables

| Name            | Example            | Description                       |
| --------------- | ------------------ | --------------------------------- |
| `PORT`          | `3000`             | HTTP port                         |
| `DATABASE_PATH` | `data/demo.sqlite` | Path of the SQLite file           |
| `JWT_SECRET`    | –                  | Secret used to sign access tokens |

## Scripts

| Command             | Description                 |
| ------------------- | --------------------------- |
| `npm run start:dev` | Start in watch mode         |
| `npm run check`     | Type-check without building |
| `npm test`          | Run unit tests              |
| `npm run test:e2e`  | Run end-to-end tests        |

## Routes

Every route needs a token unless it is marked "no". Send it as `Authorization: Bearer <accessToken>`.

| Method | Path             | Token | Sample body                                                                               |
| ------ | ---------------- | ----- | ----------------------------------------------------------------------------------------- |
| POST   | `/auth/register` | no    | `{ "username": "ada", "password": "ada-password-12345" }`                                 |
| POST   | `/auth/login`    | no    | `{ "username": "ada", "password": "ada-password-12345" }`                                 |
| POST   | `/auctions`      | yes   | `{ "title": "Game Boy", "description": "Works, with box", "startingPriceInCents": 4999 }` |
| GET    | `/auctions`      | no    | –                                                                                         |
| GET    | `/auctions/:id`  | no    | –                                                                                         |

`endsAt` is optional and must be a date in the future. Without it, the auction ends three days after it was created.

## Design decisions

- **Every route is protected by default.** One global guard (`APP_GUARD`) checks the JWT on every request, and public routes opt out with `@Public()`. A forgotten decorator fails closed with 401 instead of leaving a route open.
- **Login errors look the same.** A wrong password and an unknown username both answer 401 with the same message, so the API does not reveal which usernames exist.
- **Responses come from DTOs, not entities.** The response lists the allowed fields, so `passwordHash` and any future internal column cannot leak by accident.
- **IDs are UUIDs.** They cannot be guessed and do not reveal how many users exist.
- **Validation runs as `APP_PIPE`.** It is registered in `AppModule` instead of `main.ts`, so e2e tests that start from `AppModule` validate bodies the same way as the running server. Unknown fields in a body answer 400.
- **Prices are whole cents.** `4999` instead of `49.99`, because floating point numbers cannot store most decimal fractions exactly (`0.1 + 0.2 !== 0.3`).
- **The seller comes from the token, never from the body.** A client cannot list an item in someone else's name, and a `seller` field in the body answers 400.
- **Bad IDs fail early.** An ID that is not a UUID answers 400 before the database is queried. A valid but unknown ID answers 404.

## Known limits

- **Schema sync:** `synchronize: true` creates tables from the entities. A production app would use migrations.
- **Duplicate usernames under load:** the service checks the name before saving. If two registrations for the same name arrive at the same moment, both pass the check, and the database `UNIQUE` constraint rejects the second one with 500 instead of 409.
- **Login timing:** an unknown username skips the password check, so it answers slightly faster than a wrong password.
- **No token revocation:** a token stays valid until it expires after one hour. There is no logout or refresh token.
- **Text lengths:** SQLite does not enforce `varchar` lengths, so the DTO validation is the only check for the 120 and 2000 character limits.
