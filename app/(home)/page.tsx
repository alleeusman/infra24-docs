import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { areas, startHere } from '@/components/landing/entries';
import { SearchButton } from '@/components/landing/search-button';
import { site } from '@/lib/site';
import { source } from '@/lib/source';

export const metadata: Metadata = {
  title: { absolute: site.docsName },
  alternates: { canonical: '/' },
};

/** True when the page behind a docs URL is in this build (published, or any page in a preview build). */
function exists(href: string) {
  const slugs = href
    .replace(/^\/docs\/?/, '')
    .split('/')
    .filter(Boolean);
  return Boolean(source.getPage(slugs));
}

export default function HomePage() {
  const start = startHere.filter((item) => exists(item.href));
  const visibleAreas = areas
    .map((area) => ({ ...area, links: area.links.filter((link) => exists(link.href)) }))
    .filter((area) => area.links.length > 0);

  return (
    <main className="mx-auto w-full max-w-(--fd-layout-width) flex-1 px-4 pb-20 sm:px-6">
      <section className="border-b py-12 sm:py-16">
        <p className="mb-3 font-mono text-xs text-fd-muted-foreground">{site.docsName}</p>
        <h1 className="max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-fd-foreground sm:text-[2.5rem] sm:leading-[1.1]">
          Monitor your servers and applications
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-fd-muted-foreground">
          Install the agent, collect logs and metrics, trace requests through your applications and get alerted when
          something breaks.
        </p>
        <div className="mt-8">
          <SearchButton />
        </div>
      </section>

      {start.length > 0 ? (
        <section className="py-10" aria-labelledby="start-here">
          <h2 id="start-here" className="mb-4 text-sm font-semibold text-fd-foreground">
            Start here
          </h2>
          <div className="grid gap-3 md:grid-cols-3">
            {start.map(({ icon: Icon, ...item }) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col rounded-md border bg-fd-card p-4 transition-colors hover:border-[var(--i24-border-strong)] hover:bg-fd-muted"
              >
                <Icon className="mb-3 size-4 text-[var(--i24-accent)]" strokeWidth={1.75} aria-hidden />
                <span className="flex items-center gap-1 text-sm font-medium text-fd-foreground">
                  {item.title}
                  <ArrowRight
                    className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                </span>
                <span className="mt-1 text-sm leading-6 text-fd-muted-foreground">{item.description}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {visibleAreas.length > 0 ? (
        <section className="border-t py-10" aria-labelledby="by-area">
          <h2 id="by-area" className="mb-6 text-sm font-semibold text-fd-foreground">
            Browse by area
          </h2>
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {visibleAreas.map(({ icon: Icon, ...area }) => (
              <div key={area.title}>
                <div className="mb-1.5 flex items-center gap-2">
                  <Icon className="size-4 text-fd-muted-foreground" strokeWidth={1.75} aria-hidden />
                  <h3 className="text-sm font-semibold text-fd-foreground">{area.title}</h3>
                </div>
                <p className="mb-3 text-sm leading-6 text-fd-muted-foreground">{area.description}</p>
                <ul className="space-y-1.5">
                  {area.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm font-medium text-fd-foreground underline decoration-[var(--i24-border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--i24-accent)]"
                      >
                        {link.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {start.length === 0 && visibleAreas.length === 0 ? (
        <section className="py-10">
          <p className="max-w-2xl text-sm leading-6 text-fd-muted-foreground">
            Guides are published here as each feature is confirmed live. Start with the{' '}
            <Link href="/docs" className="font-medium text-fd-foreground underline underline-offset-4">
              documentation overview
            </Link>
            .
          </p>
        </section>
      ) : null}
    </main>
  );
}
