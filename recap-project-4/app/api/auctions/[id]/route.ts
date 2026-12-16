import { getAuction } from "@/lib/retrobid";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/auctions/[id]">,
) {
  const { id } = await params;
  const auction = await getAuction(id);
  if (!auction) {
    return Response.json({ message: "Auction not found" }, { status: 404 });
  }

  return Response.json({
    currentPriceInCents: auction.currentPriceInCents,
    bidCount: auction.bidCount,
  });
}
