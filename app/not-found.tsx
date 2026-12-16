import { HomeLayout } from 'fumadocs-ui/layouts/home';
import Link from 'next/link';
import { SearchButton } from '@/components/landing/search-button';
import { baseOptions } from '@/lib/layout.shared';

export default function NotFound() {
  return (
    <HomeLayout {...baseOptions()}>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-20 sm:px-6">
        <p className="font-mono text-xs text-fd-muted-foreground">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">This page doesn’t exist</h1>
        <p className="mt-3 text-sm leading-6 text-fd-muted-foreground">
          The link may be out of date, or the page may have moved. Search for what you need, or start from one of these
          pages.
        </p>
        <div className="mt-6">
          <SearchButton />
        </div>
        <ul className="mt-8 space-y-2 text-sm">
          <li>
            <Link href="/" className="font-medium underline underline-offset-4">
              Documentation home
            </Link>
          </li>
          <li>
            <Link href="/docs" className="font-medium underline underline-offset-4">
              Documentation overview
            </Link>
          </li>
        </ul>
      </main>
    </HomeLayout>
  );
}
