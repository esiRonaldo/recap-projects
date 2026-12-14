import "server-only";

const API_URL = process.env.RETROBID_API_URL;

export async function getOpenAuctionCount(): Promise<number> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const response = await fetch(`${API_URL}/auctions?status=open`);
  if (!response.ok) {
    throw new Error(`RetroBid answered ${response.status}`);
  }

  const auctions: unknown[] = await response.json();
  return auctions.length;
}
