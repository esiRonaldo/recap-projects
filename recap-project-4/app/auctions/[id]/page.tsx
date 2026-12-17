import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuction, getBids } from "@/lib/retrobid";
import { formatDate, formatPrice } from "@/lib/format";
import { getUsername } from "@/lib/session";
import { Countdown } from "@/components/countdown";
import { LiveStats } from "@/components/live-stats";
import { BidForm } from "@/components/bid-form";
import { ManageAuction } from "@/components/manage-auction";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type AuctionPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: AuctionPageProps): Promise<Metadata> {
  const { id } = await params;
  const auction = await getAuction(id);
  return { title: auction ? auction.title : "Auction not found" };
}

export default async function AuctionPage({ params }: AuctionPageProps) {
  const { id } = await params;
  const auction = await getAuction(id);
  if (!auction) {
    notFound();
  }
  const bids = await getBids(auction.id);
  const username = await getUsername();
  const isAuctionOpen = auction.status === "open";
  const isSeller = username === auction.seller.username;
  const minimumInCents =
    auction.bidCount === 0
      ? auction.startingPriceInCents
      : auction.currentPriceInCents + 1;

  return (
    <main className="mx-auto max-w-3xl p-8">
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
        ← All auctions
      </Link>

      <h1 className="mt-4 text-2xl font-bold">{auction.title}</h1>
      <p className="text-muted-foreground">by {auction.seller.username}</p>
      <p className="mt-4 whitespace-pre-line">{auction.description}</p>

      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Starting price</dt>
        <dd>{formatPrice(auction.startingPriceInCents)}</dd>
        <LiveStats
          key={`${auction.currentPriceInCents}-${auction.bidCount}`}
          auctionId={auction.id}
          initialStats={{
            currentPriceInCents: auction.currentPriceInCents,
            bidCount: auction.bidCount,
          }}
          live={isAuctionOpen}
        />
        <dt className="text-muted-foreground">
          {auction.status === "open" ? "Ends" : "Ended"}
        </dt>
        <dd>{formatDate(auction.endsAt)}</dd>
        {auction.status === "open" ? (
          <>
            <dt className="text-muted-foreground">Time left</dt>
            <dd>
              <Countdown endsAt={auction.endsAt} />
            </dd>
          </>
        ) : (
          <>
            <dt className="text-muted-foreground">Winner</dt>
            <dd>{auction.winner ?? "Ended without bids"}</dd>
          </>
        )}
      </dl>

      {isAuctionOpen && !username && (
        <p className="mt-6 text-sm">
          <Link href="/login" className="underline">
            Sign in
          </Link>{" "}
          to place a bid.
        </p>
      )}
      {isAuctionOpen && username && !isSeller && (
        <BidForm auctionId={auction.id} minimumInCents={minimumInCents} />
      )}
      {isSeller && auction.bidCount === 0 && (
        <ManageAuction
          auctionId={auction.id}
          title={auction.title}
          description={auction.description}
        />
      )}

      <h2 className="mt-8 mb-2 text-lg font-semibold">Bids</h2>
      {bids.length === 0 ? (
        <p className="text-muted-foreground">No bids yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bidder</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bids.map((bid) => (
              <TableRow key={bid.id}>
                <TableCell>{bid.bidder.username}</TableCell>
                <TableCell>{formatPrice(bid.amountInCents)}</TableCell>
                <TableCell>{formatDate(bid.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </main>
  );
}
