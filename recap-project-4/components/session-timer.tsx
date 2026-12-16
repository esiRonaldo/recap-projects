"use client";

import { useEffect, useState } from "react";

function formatRemaining(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function SessionTimer({ endsAt }: { endsAt: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remaining = endsAt - now;
  if (remaining <= 0) {
    return <span className="text-sm text-destructive">Session expired</span>;
  }

  return (
    <span
      suppressHydrationWarning
      className="text-sm text-muted-foreground tabular-nums"
    >
      Session {formatRemaining(remaining)}
    </span>
  );
}
