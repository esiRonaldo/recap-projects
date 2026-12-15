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
//TODO: how many error check in defensive programming?
  const response = await fetch(`${API_URL}/auctions?status=${status}`);
  if (!response.ok) {
    throw new Error(`RetroBid answered ${response.status}`);
  }

  return response.json();
}

export type Bid = {
  id: string;
  amountInCents: number;
  createdAt: string;
  bidder: { id: string; username: string };
};

export async function getAuction(id: string): Promise<Auction | null> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const response = await fetch(`${API_URL}/auctions/${encodeURIComponent(id)}`);
  if (response.status === 404 || response.status === 400) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`RetroBid answered ${response.status}`);
  }

  return response.json();
}

export async function getBids(auctionId: string): Promise<Bid[]> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const response = await fetch(
    `${API_URL}/auctions/${encodeURIComponent(auctionId)}/bids`,
  );
  if (!response.ok) {
    throw new Error(`RetroBid answered ${response.status}`);
  }

  return response.json();
}

export async function register(
  username: string,
  password: string,
): Promise<boolean> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (response.status === 409) {
    return false;
  }
  if (!response.ok) {
    throw new Error(`RetroBid answered ${response.status}`);
  }

  return true;
}

export async function login(
  username: string,
  password: string,
): Promise<string | null> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (response.status === 401) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`RetroBid answered ${response.status}`);
  }

  const data: { accessToken: string } = await response.json();
  return data.accessToken;
}
