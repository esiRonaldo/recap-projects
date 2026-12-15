"use server";

import { redirect } from "next/navigation";
import {
  createAuction,
  type CreateAuctionResult,
  type NewAuction,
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
