import "server-only";

const API_URL = process.env.RETROBID_API_URL;

export type AuctionStatus = "open" | "closed";

export type Auction = {
  id: string;
  title: string;
  description: string;
  startingPriceInCents: number;
  currentPriceInCents: number;
  bidCount: number;
  status: AuctionStatus;
  endsAt: string;
  createdAt: string;
  seller: { id: string; username: string };
  winner: string | null;
};

export async function getAuctions(status: AuctionStatus): Promise<Auction[]> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const response = await fetch(`${API_URL}/auctions?status=${status}`);
  if (!response.ok) {
    throw new Error(`RetroBid answered ${response.status}`);
  }

  return response.json();
}