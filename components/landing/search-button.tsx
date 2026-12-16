'use client';

import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { Search } from 'lucide-react';

/** Large search field on the landing page; opens the same dialog as ⌘K. */
export function SearchButton() {
  const { setOpenSearch, hotKey } = useSearchContext();

  return (
    <button
      type="button"
      onClick={() => setOpenSearch(true)}
      className="flex h-11 w-full max-w-xl items-center gap-3 rounded-md border border-[var(--i24-border-strong)] bg-fd-card px-3.5 text-left text-sm text-fd-muted-foreground transition-colors hover:border-[var(--i24-accent)] hover:text-fd-foreground"
    >
      <Search className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
      <span className="flex-1">Search the documentation</span>
      <span className="hidden items-center gap-1 sm:flex" aria-hidden>
        {hotKey.map((k, i) => (
          <kbd key={typeof k.key === 'string' ? k.key : i}>{k.display}</kbd>
        ))}
      </span>
    </button>
  );
}
