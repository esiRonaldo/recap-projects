import Form from "next/form";
import Link from "next/link";
import { getAuctions, type AuctionStatus } from "@/lib/retrobid";
import { formatDate, formatPrice } from "@/lib/format";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type HomeProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const status: AuctionStatus = params.status === "closed" ? "closed" : "open";
  const maxPrice =
    typeof params.maxPrice === "string" &&
    /^\d+(\.\d{1,2})?$/.test(params.maxPrice)
      ? params.maxPrice
      : undefined;
  const maxPriceInCents =
    maxPrice === undefined ? undefined : Math.round(Number(maxPrice) * 100);
  const auctions = await getAuctions(status, maxPriceInCents);
  const priceQuery = maxPrice === undefined ? "" : `maxPrice=${maxPrice}`;

  return (
    <main className="mx-auto max-w-3xl p-8">
      <div className="mb-8 text-center">
        <h1 className="retro-shadow text-7xl text-primary">RetroBid</h1>
        <p className="ribbon mt-2 inline-block bg-secondary px-8 py-1 font-heading text-lg tracking-widest text-secondary-foreground">
          Auctions for retro hardware
        </p>
        <p aria-hidden="true" className="mt-2 text-muted-foreground">
          • ✕ •
        </p>
      </div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <nav
          aria-label="Auction status"
          className="inline-flex rounded-lg border bg-card p-0.5"
        >
          <Link
            href={priceQuery ? `/?${priceQuery}` : "/"}
            aria-current={status === "open" ? "page" : undefined}
            className={buttonVariants({
              variant: status === "open" ? "default" : "ghost",
              size: "sm",
            })}
          >
            Open
          </Link>
          <Link
            href={`/?status=closed${priceQuery ? `&${priceQuery}` : ""}`}
            aria-current={status === "closed" ? "page" : undefined}
            className={buttonVariants({
              variant: status === "closed" ? "default" : "ghost",
              size: "sm",
            })}
          >
            Ended
          </Link>
        </nav>

        <Form action="/" className="flex items-end gap-2">
          {status === "closed" && (
            <input type="hidden" name="status" value="closed" />
          )}
          <div className="grid gap-2">
            <Label htmlFor="maxPrice">Max price in euros</Label>
            <Input
              key={maxPrice ?? ""}
              id="maxPrice"
              name="maxPrice"
              type="number"
              min="0"
              step="0.01"
              defaultValue={maxPrice}
              className="w-40"
            />
          </div>
          <Button type="submit" variant="outline">
            Filter
          </Button>
          {maxPrice !== undefined && (
            <Link
              href={status === "closed" ? "/?status=closed" : "/"}
              className={buttonVariants({ variant: "ghost" })}
            >
              Clear
            </Link>
          )}
        </Form>
      </div>

      <p className="mb-4">
        {auctions.length} auctions {status === "open" ? "are open right now" : "have ended"}
      </p>

      {auctions.length === 0 ? (
        <p className="text-muted-foreground">
          {maxPriceInCents !== undefined
            ? `No auctions at or below ${formatPrice(maxPriceInCents)}.`
            : status === "open"
              ? "No auctions are open right now."
              : "No auctions have ended yet."}
        </p>
      ) : (
        <ul className="grid gap-4">
          {auctions.map((auction) => (
            <li key={auction.id}>
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">
                    <Link
                      href={`/auctions/${auction.id}`}
                      className="hover:underline"
                    >
                      {auction.title}
                    </Link>
                  </CardTitle>
                  <CardDescription>by {auction.seller.username}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  <span className="font-semibold">
                    {formatPrice(auction.currentPriceInCents)}
                  </span>
                  <span>
                    {auction.bidCount} {auction.bidCount === 1 ? "bid" : "bids"}
                  </span>
                  <span>
                    {status === "open" ? "Ends" : "Ended"} {formatDate(auction.endsAt)}
                  </span>
                  {status === "closed" && (
                    <span>
                      {auction.winner ? `Won by ${auction.winner}` : "No bids"}
                    </span>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}