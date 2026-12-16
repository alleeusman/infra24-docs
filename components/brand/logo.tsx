import { site } from '@/lib/site';

/**
 * Infra24 product mark: the console's LogoMark (lime signal square with a terminal cursor).
 * Source: logdeck-frontend/src/components/brand/logo-mark.tsx and public/favicon.svg.
 *
 * To replace the logo, change this component only (and `public/brand/*`, `app/icon.svg` for favicons).
 */
export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" className="shrink-0">
      <rect width="32" height="32" rx="6" fill="var(--i24-brand-fill)" />
      <rect x="12.5" y="7" width="7" height="18" rx="1" fill="var(--i24-brand-on-fill)" />
    </svg>
  );
}

/** Mark + wordmark + "Docs" label, used in the top navigation. */
export function LogoLockup() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      <span className="font-semibold tracking-[-0.02em] text-fd-foreground">{site.name}</span>
      <span className="rounded-[4px] border border-fd-border px-1.5 py-px font-mono text-[11px] font-medium text-fd-muted-foreground">
        Docs
      </span>
    </span>
  );
}
