# cap Project 3 - Challenges
Translate this file ↗
The challenges are written as tickets: a short context, then a box with acceptance criteria, which describe what the result must do, and technical requirements, which set the team conventions your implementation has to follow. Unlike in the sessions, there is no step-by-step help. Where a ticket has a typical stumbling block, a hint below the box explains it.

Read through all core tickets once before writing code, just as you would in a backlog refinement: later features like price filtering or auction results affect how you model your data early on.

The tickets leave room for your own design choices: anything not fixed by the criteria is yours to decide and document in your README, including how you model relations, how you handle open edge cases, and which behavior you test on which level. Where RetroBid takes a shortcut compared to a production marketplace, stick to the ticket scope in code and note the trade-off for the Known limits section of your README.

Set Up RetroBid
RetroBid starts as an empty folder. Before the first auction can be stored, the project needs a database, a configuration that tells it where the database lives, and validation for every request body.

Challenge
0/6
Set Up RetroBid
Acceptance criteria


npm run start:dev starts the server without errors, and the SQLite file appears at the path set in .env

.env.example lists every variable the app needs, without secret values

npm run check and npm test pass

The project is a repository on GitHub, and neither .env nor the database file is committed
Technical requirements


The database path comes from the environment, not from the code

One global ValidationPipe checks every request body and rejects fields that no DTO declares
Done when
Set DATABASE_PATH=data/demo.sqlite in .env and start the server: data/demo.sqlite appears, and git status does not list it.

Hint
If your e2e tests later accept bodies that the running server rejects, the pipe is registered with app.useGlobalPipes() in main.ts. Tests that start from AppModule never run main.ts. Register the pipe in AppModule with the APP_PIPE token instead, and both get it.

Accounts and Login
Without user accounts, RetroBid cannot tell who listed an item or who placed a bid. Every seller and bidder signs up with a public username that appears next to their auctions and bids, while their credentials stay private on the server.

Challenge
0/6
Accounts and Login
Acceptance criteria


POST /auth/register with username (up to 40 characters) and password (15 to 128 characters) answers 201 with id and username, and nothing else

A username that already exists answers 409

POST /auth/login answers 200 with { "accessToken": "..." }. A wrong password and an unknown username both answer 401 with the same message.

Every route needs a valid token unless it is marked as public. Register and login are public.
Technical requirements


Passwords are stored as Argon2id hashes

One global guard checks the token on every request, and public routes opt out with a decorator
Done when
Register ada twice (201, then 409), log in, and paste the token into the debugger at jwt.io: it shows sub, username, and exp.

Hint
If the login answers 500 and the log says secretOrPrivateKey must have a value, JWT_SECRET is empty. That happens, for example, when you copy .env.example to .env and forget to fill in the secret.

List an Item
Users can sign in, but there is nothing to bid on yet. A seller lists an item with a title, a description, and a starting price. Most auctions run for three days, so the end date is optional.

Challenge
0/6
List an Item
Acceptance criteria


POST /auctions with title (up to 120 characters), description (up to 2000 characters), and startingPriceInCents (a whole number of at least 1) answers 201 with the new auction, including id, endsAt, createdAt, and the seller’s username

Without endsAt, the auction ends three days after it was created. An endsAt in the past answers 400.

The seller comes from the token: without a token, the request answers 401, and a seller field in the body answers 400

GET /auctions and GET /auctions/:id work without a token. An unknown ID answers 404, an ID that is not a UUID 400.
Technical requirements


Prices are stored as whole cents

Responses are built from response DTOs, not from entities
Done when
Create an auction without endsAt, then try one with an endsAt in the past (400). Without a token, GET /auctions/<id> shows the first auction with an endsAt three days after its createdAt.

Hint
Two things trip up the validation of endsAt. Without @Type(() => Date) from class-transformer, the value stays a string, and even a valid date fails with endsAt must be a Date instance. And @MinDate(new Date()) compares with the moment the server started: an hour later, a date from 30 minutes ago still passes. @MinDate(() => new Date()) compares with the time of each request. Its default message prints the function, so pass your own message.

Place a Bid
RetroBid lists auctions, but nobody can bid on them yet. For an auction to stay fair, each new bid has to beat the current price before time runs out, and sellers must not drive up the price of their own items.

Challenge
0/6
Place a Bid
Acceptance criteria


POST /auctions/:id/bids with amountInCents answers 201 with the bid, including the bidder’s username

The first bid reaches at least the starting price. Every further bid must be strictly higher than the highest bid so far; any bid below that minimum answers 409.

A bid on an auction that has ended answers 409, a bid on your own auction 403, and a bid on an unknown auction 404

Every auction shows currentPriceInCents (the highest bid, or the starting price while there is none) and bidCount

GET /auctions/:id/bids lists the bids of an auction, the highest first
Technical requirements


The rules live in a service, not in the controller
Done when
As ada, list an item for 5000 cents. As bob, bid 4000 (409), then 5000 (201). As eve, bid 5000 (409), then 6000 (201). As ada, bid on your own auction (403). GET /auctions/<id> shows "currentPriceInCents": 6000 and "bidCount": 2.

Hint
The API never creates an auction that has already ended, so a test cannot get one through a request. Create the auction, then move its end into the past through the repository: app.get<Repository<Auction>>(getRepositoryToken(Auction)).update(id, { endsAt: new Date(Date.now() - 1000) }).

Browse Auctions
The list of auctions grows, and most visitors look for something specific: auctions that are still open, below a price they can afford. The list should answer that without making clients compare dates themselves.

Challenge
0/4
Browse Auctions
Acceptance criteria


Every auction in a response shows status: "open" before endsAt, "closed" from then on

GET /auctions (and ?status=open) lists open auctions, the one that ends soonest first. ?status=closed lists ended auctions, the one that ended latest first. Any other status answers 400.

?maxPriceInCents=5000 returns only auctions whose current price is at most 5000 cents, and it combines with status
Technical requirements


The database filters and sorts, not JavaScript after loading every auction
Done when
With two open auctions at 3000 and 8000 cents, GET /auctions?maxPriceInCents=5000 returns only the first one, and it shows "status": "open".

Hint
The price filter depends on where the current price lives. If you compute it from the bids, the query builder joins the bids, groups by auction, and compares COALESCE(MAX(bid.amountInCents), auction.startingPriceInCents) in having(). If the auction stores its current price and every bid updates it, the filter is a plain LessThanOrEqual(). Both work. Explain your choice in the README.

Manage Your Listings
Sellers make typos, and sometimes an item breaks before the auction ends. Before the first bid arrives, a seller may fix the text or withdraw the listing; once someone has bid, changing the description or pulling the auction would alter what that bidder offered to buy.

Challenge
0/5
Manage Your Listings
Acceptance criteria


PATCH /auctions/:id with title, description, or both answers 200 with the updated auction. startingPriceInCents or endsAt in the body answers 400.

DELETE /auctions/:id answers 204, and from then on the auction answers 404

Both answer 403 for anyone but the seller, and 409 once the auction has at least one bid

Unknown IDs answer 404 for every logged-in user
Technical requirements


The ownership check runs in the service, after the auction is loaded
Done when
As bob, try to change the title of ada’s auction (403). As ada, fix the title (200). Let bob bid, then try to withdraw the auction as ada (409).

Hint
A PATCH with an empty body {} is valid. If it answers 500 with UpdateValuesMissingError, the service calls repository.update() with nothing to update. Load the auction, merge the changes, and save it instead.

Results and My Bids
When an auction ends, the seller and the bidders want to know who won. Bidders with several auctions running also lose track of where they are still in the lead.

Challenge
0/5
Results and My Bids
Acceptance criteria


Every auction shows winner: the username of the highest bidder once the auction has ended, otherwise null. An ended auction without bids has no winner either.

A logged-in user lists every auction they have bid on, once each. Every entry shows the auction’s id and title, the user’s highest bid, and status: "leading" or "outbid" while the auction is open, "won" or "lost" after it ended.

Without a token, this list answers 401
Technical requirements


You design the route for the list yourself and document it in your README

Winner and status are derived when a client asks, not stored
Done when
As bob and eve, bid on two of ada’s auctions so that each of them leads once: both lists show one "leading" and one "outbid". Once an auction has ended, it shows its winner, and the winner’s list shows "won".

A README for Your Portfolio
Someone opens your repository on GitHub: a recruiter, a future team lead, or you in six months. Within a few minutes, they should know what RetroBid does, how to start it, and why it is built the way it is.

Challenge
0/5
A README for Your Portfolio
Acceptance criteria


A developer who has never seen the project starts it from a fresh clone by following the README

The README lists every route with its method, its path, and whether it needs a token

At least three design decisions with their reasons, for example how auctions reference users, where the current price comes from, how you shaped your own routes, or which check runs first when a request breaks more than one rule

A section names known limits of the API itself (beyond missing frontend or payment features): edge cases, security trade-offs, or scaling limits a production auction backend would still need to solve
Technical requirements


The start instructions work without your .env: .env.example and the README say what to fill in
Done when
Clone your repository into a new folder, follow only the README, and start the server.

Bonus: Two Bids at Once
Two bidders send 6000 cents for the same auction in the same moment. Both requests read the highest bid, both find 5000, and both save. The auction now has two winning bids of the same amount.

Challenge
0/3
Two Bids at Once
Acceptance criteria


Of two equal bids sent at the same time, one answers 201 and the other 409

Every rule for placing a bid still holds
Technical requirements


The database checks the rules in the same statement that stores the new price, not JavaScript before it
Done when
A test sends two bids of 6000 cents with Promise.all(): one answers 201, the other 409, and the auction has one bid of 6000 cents.

Hint
If the auction stores its highest bid (null while there is none), one UPDATE can check and change it at once. The TypeORM docs on the update query builder show the method chain.

const result = await this.auctions
  .createQueryBuilder()
  .update(Auction)
  .set({ highestBidInCents: amountInCents })
  .where("id = :auctionId", { auctionId })
  .andWhere("endsAt > :now", { now: new Date() })
  .andWhere(
    "((highestBidInCents IS NULL AND startingPriceInCents <= :amountInCents) OR highestBidInCents < :amountInCents)",
    { amountInCents },
  )
  .execute();

Load the auction first so unknown IDs (404) and bids on your own auction (403) are still handled before the update runs. Afterwards, result.affected is 0 when no row matched because the bid was too low or the auction has ended (409). Save the bid only after the update succeeded. Keep the outer brackets: andWhere() does not add any, and without them the OR applies to the whole statement, which then updates a different auction.

Bonus: Watchlist
Some users want to follow an auction before they decide to bid. A watchlist keeps those auctions in one place.

Challenge
0/4
Watchlist
Acceptance criteria


A logged-in user adds an auction to their watchlist and removes it again. Adding the same auction twice keeps one entry.

The watchlist lists every watched auction with its current price and status

An unknown auction answers 404
Technical requirements


Users and auctions are linked by a many-to-many relation
Done when
Add two auctions to ada’s watchlist, remove one of them, and list the watchlist.

Hint
A many-to-many relation needs @JoinTable() on exactly one side, the owning side. The TypeORM docs on many-to-many relations show how to save and load one.

Bonus: Admins Remove Listings
Every marketplace gets fake or prohibited listings sooner or later. Unlike sellers, admins must be able to remove a fraudulent auction even after unsuspecting users have placed bids on it.

Challenge
0/4
Admins Remove Listings
Acceptance criteria


DELETE /auctions/:id by an admin answers 204 for any auction, also one with bids. For everyone else, the rules for withdrawing an auction stay as they are.

Registration cannot create an admin: role in the body answers 400

A script makes an existing user an admin, and the role applies from their next login
Technical requirements


The user stores role ("user" or "admin"), and the token carries it
Done when
Make ada an admin with the script, log in again, and delete an auction of bob’s that already has a bid (204).

Hint
If deleting an auction with bids fails with FOREIGN KEY constraint failed, the relation from the bid to its auction lacks onDelete: "CASCADE".

Bonus: Pages of Auctions
With hundreds of auctions, one response that contains all of them is slow to load and hard to use. Clients want them one page at a time. Wrapping the list in an object changes the existing contract of GET /auctions, so update your earlier tests for this route accordingly.

Challenge
0/4
Pages of Auctions
Acceptance criteria


GET /auctions?page=2&limit=20 returns the second page of 20 auctions, with filters and sort order as before

The response has the shape { data, meta }, and meta holds page, limit, total, and totalPages

Without page and limit, the first page of 20 comes back. A limit above 100 answers 400.
Technical requirements


The sort order ends with id, so page boundaries stay the same between two requests
Done when
With three open auctions, GET /auctions?page=2&limit=2 returns one auction and "meta": { "page": 2, "limit": 2, "total": 3, "totalPages": 2 }.

Bonus: API Documentation with Swagger
RetroBid has no frontend. Someone who opens your repository can read the README, but they cannot try any routes without setting up an HTTP client first. Serving interactive API documentation lets visitors inspect your schemas and test endpoints straight from the browser.

Challenge
0/5
API Documentation with Swagger
Acceptance criteria


Swagger UI at /api shows every route with the schemas of its request and response

After logging in through Swagger UI and authorizing with the token, protected routes work from the browser

Error responses are documented where they occur: 401, 403, 404, and 409

Swagger UI is only available when NODE_ENV is not production
Technical requirements


@nestjs/swagger with its CLI plugin
Done when
In Swagger UI, log in, authorize with the token, and place a bid with “Try it out”.

Hint
If the schema of your update DTO shows no properties, PartialType comes from @nestjs/mapped-types. Import it from @nestjs/swagger instead. The NestJS docs on OpenAPI cover the setup.