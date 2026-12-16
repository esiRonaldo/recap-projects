"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createAuction,
  deleteAuction,
  placeBid,
  updateAuction,
  type AuctionChanges,
  type CreateAuctionResult,
  type DeleteAuctionResult,
  type NewAuction,
  type PlaceBidResult,
  type UpdateAuctionResult,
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

type EditActionResult = { ok: true } | { ok: false; error: string };

const manageErrorMessages: Record<number, string> = {
  400: "Title and description must not be empty. The title can have at most 120 characters, the description 2000.",
  403: "Only the seller can change this auction.",
  404: "This auction does not exist anymore.",
  409: "Someone has bid in the meantime, so this auction can no longer be changed or withdrawn.",
};

export async function editAuction(
  auctionId: string,
  changes: AuctionChanges,
): Promise<EditActionResult> {
  let result: UpdateAuctionResult;
  try {
    result = await updateAuction(auctionId, changes);
  } catch {
    return { ok: false, error: "RetroBid is not answering. Please try again." };
  }

  if (result.ok) {
    revalidatePath(`/auctions/${auctionId}`);
    return { ok: true };
  }
  if (result.status === 401) {
    redirect("/login");
  }
  return {
    ok: false,
    error:
      manageErrorMessages[result.status] ??
      `RetroBid could not save the changes (status ${result.status}). Please try again.`,
  };
}

export async function withdrawAuction(
  auctionId: string,
): Promise<ActionResult> {
  let result: DeleteAuctionResult;
  try {
    result = await deleteAuction(auctionId);
  } catch {
    return { ok: false, error: "RetroBid is not answering. Please try again." };
  }

  if (!result.ok) {
    if (result.status === 401) {
      redirect("/login");
    }
    return {
      ok: false,
      error:
        manageErrorMessages[result.status] ??
        `RetroBid could not withdraw the auction (status ${result.status}). Please try again.`,
    };
  }

  redirect("/");
}
