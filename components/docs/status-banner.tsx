import { isPreviewBuild, type PageStatus } from '@/lib/status';

type Requires = { agent?: string; backend?: boolean; console?: boolean } | undefined;

/**
 * Shown only in preview builds, on pages that are not published. Production builds never contain these pages.
 */
export function StatusBanner({ status, requires }: { status: PageStatus; requires: Requires }) {
  if (!isPreviewBuild || status === 'published') return null;

  const needs = [
    requires?.backend ? 'API deploy' : null,
    requires?.console ? 'console deploy' : null,
    requires?.agent ? `agent ${requires.agent}` : null,
  ].filter(Boolean);

  return (
    <div
      role="note"
      data-docs-status={status}
      className="mb-2 rounded-md border border-dashed border-[var(--i24-warning)] px-3 py-2 text-sm text-fd-foreground"
    >
      <strong className="font-semibold">{status === 'draft' ? 'Draft' : 'Unreleased'}.</strong>{' '}
      <span className="text-fd-muted-foreground">
        Preview only. This page is excluded from production builds
        {needs.length > 0 ? ` until it is released (needs ${needs.join(', ')}).` : '.'}
      </span>
    </div>
  );
}
