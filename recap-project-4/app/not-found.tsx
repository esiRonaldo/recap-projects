import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl p-8 text-center">
      <h1 className="retro-shadow text-7xl text-primary">404</h1>
      <p className="mt-4 text-muted-foreground">This page does not exist.</p>
      <Link href="/" className={buttonVariants({ className: "mt-6" })}>
        Back to all auctions
      </Link>
    </main>
  );
}
