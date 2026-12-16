export function SiteFooter() {
  return (
    <footer className="sticky bottom-0 z-10 mt-auto bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm sm:px-6 lg:px-8">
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
