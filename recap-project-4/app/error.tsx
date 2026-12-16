"use client";

import { Button } from "@/components/ui/button";

type ErrorPageProps = {
  retry: () => void;
};

export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <main className="mx-auto max-w-3xl p-8 text-center">
      <h1 className="text-5xl text-primary">Something went wrong</h1>
      <p className="mt-4 text-muted-foreground">
        RetroBid is not answering right now. Please try again in a moment.
      </p>
      <Button className="mt-6" onClick={() => retry()}>
        Try again
      </Button>
    </main>
  );
}
