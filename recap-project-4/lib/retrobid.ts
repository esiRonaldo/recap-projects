import "server-only";
import { getToken } from "@/lib/session";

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

export async function getAuctions(
  status: AuctionStatus,
  maxPriceInCents?: number,
): Promise<Auction[]> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }
//TODO: how many error check in defensive programming?
  const query = new URLSearchParams({ status });
  if (maxPriceInCents !== undefined) {
    query.set("maxPriceInCents", String(maxPriceInCents));
  }
  const response = await fetch(`${API_URL}/auctions?${query}`);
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

export type NewAuction = {
  title: string;
  description: string;
  startingPriceInCents: number;
  endsAt?: string;
};

export type CreateAuctionResult =
  | { ok: true; auction: Auction }
  | { ok: false; status: number; message: string };

export async function createAuction(
  newAuction: NewAuction,
): Promise<CreateAuctionResult> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const token = await getToken();
  const response = await fetch(`${API_URL}/auctions`, {//TODO: refactor return type of response
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(newAuction),
  });

  if (!response.ok) {
    const body: { message?: string | string[] } = await response
      .json()
      .catch(() => ({}));
    const message = Array.isArray(body.message)
      ? body.message.join(", ")
      : (body.message ?? `RetroBid answered ${response.status}`);
    return { ok: false, status: response.status, message };
  }

  const auction: Auction = await response.json();
  return { ok: true, auction };
}

export type PlaceBidResult =
  | { ok: true; bid: Bid }
  | { ok: false; status: number; message: string };

export async function placeBid(
  auctionId: string,
  amountInCents: number,
): Promise<PlaceBidResult> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const token = await getToken();
  const response = await fetch(
    `${API_URL}/auctions/${encodeURIComponent(auctionId)}/bids`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ amountInCents }),
    },
  );

  if (!response.ok) {
    const body: { message?: string | string[] } = await response
      .json()
      .catch(() => ({}));
    const message = Array.isArray(body.message)
      ? body.message.join(", ")
      : (body.message ?? `RetroBid answered ${response.status}`);
    return { ok: false, status: response.status, message };
  }

  const bid: Bid = await response.json();
  return { ok: true, bid };
}

export type MyBidStatus = "leading" | "outbid" | "won" | "lost";

export type MyBid = {
  auctionId: string;
  title: string;
  myHighestBidInCents: number;
  currentPriceInCents: number;
  endsAt: string;
  status: MyBidStatus;
};

export async function getMyBids(): Promise<MyBid[] | null> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const token = await getToken();
  const response = await fetch(`${API_URL}/me/bids`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`RetroBid answered ${response.status}`);
  }

  return response.json();
}

export type AuctionChanges = {
  title: string;
  description: string;
};

export type UpdateAuctionResult =
  | { ok: true; auction: Auction }
  | { ok: false; status: number; message: string };

export async function updateAuction(
  id: string,
  changes: AuctionChanges,
): Promise<UpdateAuctionResult> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const token = await getToken();
  const response = await fetch(`${API_URL}/auctions/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(changes),
  });

  if (!response.ok) {
    const body: { message?: string | string[] } = await response
      .json()
      .catch(() => ({}));
    const message = Array.isArray(body.message)
      ? body.message.join(", ")
      : (body.message ?? `RetroBid answered ${response.status}`);
    return { ok: false, status: response.status, message };
  }

  const auction: Auction = await response.json();
  return { ok: true, auction };
}

export type DeleteAuctionResult =
  | { ok: true }
  | { ok: false; status: number; message: string };

export async function deleteAuction(id: string): Promise<DeleteAuctionResult> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const token = await getToken();
  const response = await fetch(`${API_URL}/auctions/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const body: { message?: string | string[] } = await response
      .json()
      .catch(() => ({}));
    const message = Array.isArray(body.message)
      ? body.message.join(", ")
      : (body.message ?? `RetroBid answered ${response.status}`);
    return { ok: false, status: response.status, message };
  }

  return { ok: true };
}
