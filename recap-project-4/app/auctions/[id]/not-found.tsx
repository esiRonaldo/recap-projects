import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function AuctionNotFound() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-bold">Auction not found</h1>
      <p className="mt-2 text-muted-foreground">
        This auction does not exist or was withdrawn.
      </p>
      <Link href="/" className={buttonVariants({ className: "mt-6" })}>
        Back to all auctions
      </Link>
    </main>
  );
}
