/**
 * Site and brand settings, in one place.
 *
 * To rebrand: change the values here and the files in `public/brand/`.
 * The logo itself is drawn by `components/brand/logo.tsx`; colours live in `app/global.css` (`--i24-*`).
 */
export const site = {
  /** Product name as customers see it. */
  name: 'Infra24',
  /** Title suffix and default title. */
  docsName: 'Infra24 Docs',
  description:
    'Install the Infra24 agent, collect logs and metrics, trace your applications and get alerted when something breaks.',
  /** Canonical origin of this site (no trailing slash). */
  url: 'https://docs.infra24.io',
  /** The product. Workspaces live on subdomains of this domain. */
  productUrl: 'https://infra24.io',
} as const;

export const docsRoute = '/docs';
