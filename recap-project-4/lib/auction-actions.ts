"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createAuction,
  placeBid,
  type CreateAuctionResult,
  type NewAuction,
  type PlaceBidResult,
} from "@/lib/retrobid";

type ActionResult = { ok: false; error: string };

export async function listItem(newAuction: NewAuction): Promise<ActionResult> {
  let result: CreateAuctionResult;
  try {
    result = await createAuction(newAuction);
  } catch {
    return { ok: false, error: "RetroBid is not answering. Please try again." };
  }

  if (!result.ok) {
    if (result.status === 401) {
      redirect("/login");
    }
    return { ok: false, error: result.message };
  }

  redirect(`/auctions/${result.auction.id}`);
}

type BidActionResult = { ok: true } | { ok: false; error: string };

const bidErrorMessages: Record<number, string> = {
  400: "The amount is not valid. Use euros with at most two decimal places.",
  403: "You cannot bid on your own auction.",
  404: "This auction does not exist anymore.",
  409: "Your bid is too low or the auction has ended. The page now shows the latest price.",
};

export async function submitBid(
  auctionId: string,
  amountInCents: number,
): Promise<BidActionResult> {
  let result: PlaceBidResult;
  try {
    result = await placeBid(auctionId, amountInCents);
  } catch {
    return { ok: false, error: "RetroBid is not answering. Please try again." };
  }

  revalidatePath(`/auctions/${auctionId}`);

  if (result.ok) {
    return { ok: true };
  }
  if (result.status === 401) {
    redirect("/login");
  }
  return {
    ok: false,
    error:
      bidErrorMessages[result.status] ??
      `RetroBid could not take the bid (status ${result.status}). Please try again.`,
  };
}
