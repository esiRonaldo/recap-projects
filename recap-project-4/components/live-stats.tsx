"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";

type Stats = {
  currentPriceInCents: number;
  bidCount: number;
};

type LiveStatsProps = {
  auctionId: string;
  initialStats: Stats;
  live: boolean;
};

export function LiveStats({ auctionId, initialStats, live }: LiveStatsProps) {
  const [stats, setStats] = useState(initialStats);

  useEffect(() => {
    if (!live) {
      return;
    }

    const timer = setInterval(async () => {
      if (document.hidden) {
        return;
      }
      try {
        const response = await fetch(`/api/auctions/${auctionId}`);
        if (response.ok) {
          setStats(await response.json());
        }
      } catch {
        // Try again on the next tick.
      }
    }, 10_000);
    return () => clearInterval(timer);
  }, [auctionId, live]);

  return (
    <>
      <dt className="text-muted-foreground">Current price</dt>
      <dd className="font-semibold">
        {formatPrice(stats.currentPriceInCents)}
      </dd>
      <dt className="text-muted-foreground">Bids</dt>
      <dd>{stats.bidCount}</dd>
    </>
  );
}
