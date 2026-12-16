import Link from "next/link";
import { Gavel, LogIn, LogOut, Plus, UserPlus } from "lucide-react";
import { getSessionEndsAt, getUsername } from "@/lib/session";
import { signOut } from "@/lib/auth-actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { SessionTimer } from "@/components/session-timer";
import { ThemeToggle } from "@/components/theme-toggle";

export async function SiteHeader() {
  const username = await getUsername();
  const sessionEndsAt = await getSessionEndsAt();

  return (
    <header className="sticky top-0 z-10 border-b-4 border-primary bg-header text-header-foreground">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-full border-2 border-header-foreground font-heading text-lg">
            RB
          </span>
          <span className="font-heading text-2xl tracking-wider">RetroBid</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-3">
          {username ? (
            <>
              <nav className="flex items-center gap-1">
                <Link
                  href="/auctions/new"
                  aria-label="List an item"
                  className={buttonVariants({ variant: "ghost" })}
                >
                  <Plus data-icon="inline-start" />
                  <span className="hidden sm:inline">List an item</span>
                </Link>
                <Link
                  href="/my-bids"
                  aria-label="My bids"
                  className={buttonVariants({ variant: "ghost" })}
                >
                  <Gavel data-icon="inline-start" />
                  <span className="hidden sm:inline">My bids</span>
                </Link>
              </nav>
              <div className="hidden h-8 w-px bg-header-foreground/30 md:block" />
              <div className="hidden flex-col items-end leading-tight md:flex">
                <span className="text-sm font-medium">{username}</span>
                {sessionEndsAt && <SessionTimer endsAt={sessionEndsAt} />}
              </div>
              <form action={signOut}>
                <Button type="submit" variant="outline" aria-label="Sign out">
                  <LogOut data-icon="inline-start" />
                  <span className="hidden sm:inline">Sign out</span>
                </Button>
              </form>
            </>
          ) : (
            <nav className="flex items-center gap-1 sm:gap-2">
              <Link
                href="/login"
                aria-label="Sign in"
                className={buttonVariants({ variant: "ghost" })}
              >
                <LogIn data-icon="inline-start" />
                <span className="hidden sm:inline">Sign in</span>
              </Link>
              <Link
                href="/register"
                aria-label="Sign up"
                className={buttonVariants()}
              >
                <UserPlus data-icon="inline-start" />
                <span className="hidden sm:inline">Sign up</span>
              </Link>
            </nav>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
