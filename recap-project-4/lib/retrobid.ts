import "server-only";
import { cache } from "react";
import { getToken } from "@/lib/session";

const API_URL = process.env.RETROBID_API_URL;

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  withToken?: boolean;
};

async function request(
  path: string,
  { method = "GET", body, withToken = false }: RequestOptions = {},
): Promise<Response> {
  if (!API_URL) {
    throw new Error("RETROBID_API_URL is missing in .env.local");
  }

  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (withToken) {
    headers.Authorization = `Bearer ${await getToken()}`;
  }

  return fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

type Failure = { ok: false; status: number; message: string };

async function toFailure(response: Response): Promise<Failure> {
  const body: { message?: string | string[] } = await response
    .json()
    .catch(() => ({}));
  const message = Array.isArray(body.message)
    ? body.message.join(", ")
    : (body.message ?? `RetroBid answered ${response.status}`);
  return { ok: false, status: response.status, message };
}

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
//TODO: how many error check in defensive programming?
  const query = new URLSearchParams({ status });
  if (maxPriceInCents !== undefined) {
    query.set("maxPriceInCents", String(maxPriceInCents));
  }
  const response = await request(`/auctions?${query}`);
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

// cache() lets generateMetadata and the page share one request per render.
export const getAuction = cache(
  async (id: string): Promise<Auction | null> => {
    const response = await request(`/auctions/${encodeURIComponent(id)}`);
    if (response.status === 404 || response.status === 400) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`RetroBid answered ${response.status}`);
    }

    return response.json();
  },
);

export async function getBids(auctionId: string): Promise<Bid[]> {
  const response = await request(
    `/auctions/${encodeURIComponent(auctionId)}/bids`,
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
  const response = await request("/auth/register", {
    method: "POST",
    body: { username, password },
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
  const response = await request("/auth/login", {
    method: "POST",
    body: { username, password },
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

export type CreateAuctionResult = { ok: true; auction: Auction } | Failure;

export async function createAuction(
  newAuction: NewAuction,
): Promise<CreateAuctionResult> {
  const response = await request("/auctions", {
    method: "POST",
    body: newAuction,
    withToken: true,
  });
  if (!response.ok) {
    return toFailure(response);
  }

  const auction: Auction = await response.json();
  return { ok: true, auction };
}

export type PlaceBidResult = { ok: true; bid: Bid } | Failure;

export async function placeBid(
  auctionId: string,
  amountInCents: number,
): Promise<PlaceBidResult> {
  const response = await request(
    `/auctions/${encodeURIComponent(auctionId)}/bids`,
    { method: "POST", body: { amountInCents }, withToken: true },
  );
  if (!response.ok) {
    return toFailure(response);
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
  const response = await request("/me/bids", { withToken: true });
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

export type UpdateAuctionResult = { ok: true; auction: Auction } | Failure;

export async function updateAuction(
  id: string,
  changes: AuctionChanges,
): Promise<UpdateAuctionResult> {
  const response = await request(`/auctions/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: changes,
    withToken: true,
  });
  if (!response.ok) {
    return toFailure(response);
  }

  const auction: Auction = await response.json();
  return { ok: true, auction };
}

export type DeleteAuctionResult = { ok: true } | Failure;

export async function deleteAuction(id: string): Promise<DeleteAuctionResult> {
  const response = await request(`/auctions/${encodeURIComponent(id)}`, {
    method: "DELETE",
    withToken: true,
  });
  if (!response.ok) {
    return toFailure(response);
  }

  return { ok: true };
}
