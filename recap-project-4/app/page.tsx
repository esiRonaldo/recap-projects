import { connection } from "next/server";
import { getOpenAuctionCount } from "@/lib/retrobid";

export default async function Home() {
  await connection();
  const openCount = await getOpenAuctionCount();

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">RetroBid</h1>
      <p>{openCount} auctions are open right now</p>
    </main>
  );
}