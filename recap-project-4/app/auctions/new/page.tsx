import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getToken } from "@/lib/session";
import { NewAuctionForm } from "@/components/new-auction-form";

export const metadata: Metadata = { title: "List an item" };

export default async function NewAuctionPage() {
  const token = await getToken();
  if (!token) {
    redirect("/login");
  }

  return (
    <main className="mx-auto w-full max-w-xl p-8">
      <h1 className="text-2xl font-bold">List an item</h1>
      <NewAuctionForm />
    </main>
  );
}
