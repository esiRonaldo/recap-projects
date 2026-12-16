export function SiteFooter() {
  return (
    <footer className="sticky bottom-0 z-10 mt-auto border-t bg-background">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-8 py-4 text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} RetroBid · Auctions for retro hardware</p>
        <a
          href="https://github.com/esiRonaldo/recap-projects"
          className="hover:underline"
        >
          Source on GitHub
        </a>
      </div>
    </footer>
  );
}
