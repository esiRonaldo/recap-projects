"use client";

import { Button } from "@/components/ui/button";

type AuctionErrorProps = {
  retry: () => void;
};

export default function AuctionError({ retry }: AuctionErrorProps) {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-muted-foreground">
        RetroBid is not answering right now. Please try again in a moment.
      </p>
      <Button className="mt-6" onClick={() => retry()}>
        Try again
      </Button>
    </main>
  );
}
