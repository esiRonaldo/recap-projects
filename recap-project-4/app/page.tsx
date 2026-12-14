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
import { buttonVariants } from "@/components/ui/button";

type HomeProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const status: AuctionStatus = params.status === "closed" ? "closed" : "open";
  const auctions = await getAuctions(status);

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-2xl font-bold">RetroBid</h1>
      <nav className="mb-6 flex gap-2">
        <Link
          href="/"
          className={buttonVariants({
            variant: status === "open" ? "default" : "outline",
          })}
        >
          Open
        </Link>
        <Link
          href="/?status=closed"
          className={buttonVariants({
            variant: status === "closed" ? "default" : "outline",
          })}
        >
          Ended
        </Link>
      </nav>

      <p className="mb-4">
        {auctions.length} auctions {status === "open" ? "are open right now" : "have ended"}
      </p>

      {auctions.length === 0 ? (
        <p className="text-muted-foreground">
          {status === "open"
            ? "No auctions are open right now."
            : "No auctions have ended yet."}
        </p>
      ) : (
        <ul className="grid gap-4">
          {auctions.map((auction) => (
            <li key={auction.id}>
              <Card>
                <CardHeader>
                  <CardTitle>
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