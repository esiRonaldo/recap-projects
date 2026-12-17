import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getMyBids } from "@/lib/retrobid";
import { getToken } from "@/lib/session";
import { formatDate, formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const statusBadges = {
  leading: { label: "Leading", variant: "default" },
  outbid: { label: "Outbid", variant: "destructive" },
  won: { label: "Won", variant: "secondary" },
  lost: { label: "Lost", variant: "outline" },
} as const;

export const metadata: Metadata = { title: "My bids" };

export default async function MyBidsPage() {
  const token = await getToken();
  if (!token) {
    redirect("/login");
  }

  const bids = await getMyBids();
  if (bids === null) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-2xl font-bold">My bids</h1>
      {bids.length === 0 ? (
        <p className="text-muted-foreground">
          You have not placed any bids yet.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Auction</TableHead>
              <TableHead>My highest bid</TableHead>
              <TableHead>Current price</TableHead>
              <TableHead>Ends</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bids.map((bid) => (
              <TableRow key={bid.auctionId}>
                <TableCell>
                  <Link
                    href={`/auctions/${bid.auctionId}`}
                    className="hover:underline"
                  >
                    {bid.title}
                  </Link>
                </TableCell>
                <TableCell>{formatPrice(bid.myHighestBidInCents)}</TableCell>
                <TableCell>{formatPrice(bid.currentPriceInCents)}</TableCell>
                <TableCell>{formatDate(bid.endsAt)}</TableCell>
                <TableCell>
                  <Badge variant={statusBadges[bid.status].variant}>
                    {statusBadges[bid.status].label}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </main>
  );
}
