import Link from "next/link";
import { getSessionEndsAt, getUsername } from "@/lib/session";
import { signOut } from "@/lib/auth-actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { SessionTimer } from "@/components/session-timer";

export async function SiteHeader() {
  const username = await getUsername();
  const sessionEndsAt = await getSessionEndsAt();

  return (
    <header className="sticky top-0 z-10 border-b bg-background">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-8 py-4">
        <Link href="/" className="font-bold">
          RetroBid
        </Link>
        {username ? (
          <div className="flex items-center gap-4">
            <Link
              href="/auctions/new"
              className={buttonVariants({ variant: "ghost" })}
            >
              List an item
            </Link>
            <Link
              href="/my-bids"
              className={buttonVariants({ variant: "ghost" })}
            >
              My bids
            </Link>
            <span className="text-sm text-muted-foreground">{username}</span>
            {sessionEndsAt && <SessionTimer endsAt={sessionEndsAt} />}
            <form action={signOut}>
              <Button type="submit" variant="outline">
                Sign out
              </Button>
            </form>
          </div>
        ) : (
          <nav className="flex gap-2">
            <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
              Sign in
            </Link>
            <Link href="/register" className={buttonVariants()}>
              Sign up
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
