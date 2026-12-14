"use client";

import { useEffect, useState } from "react";

type CountdownProps = {
  endsAt: string;
};

function formatTimeLeft(milliseconds: number): string {
  if (milliseconds <= 0) {
    return "Ended";
  }

  const totalSeconds = Math.floor(milliseconds / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

export function Countdown({ endsAt }: CountdownProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const end = new Date(endsAt).getTime();

  return <span suppressHydrationWarning>{formatTimeLeft(end - now)}</span>;
}
