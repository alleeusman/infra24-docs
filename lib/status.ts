/**
 * Documentation release status.
 *
 * - draft:       being written
 * - unreleased:  written for a feature that is not deployed yet
 * - published:   describes behaviour customers have today
 *
 * Production builds include only `published` pages. A preview build (`DOCS_PREVIEW=1`) includes everything and marks
 * non-published pages with a banner. Preview output must never be deployed publicly: see README "Previews".
 */
export const PAGE_STATUSES = ['draft', 'unreleased', 'published'] as const;
export type PageStatus = (typeof PAGE_STATUSES)[number];

export const isPreviewBuild = process.env.DOCS_PREVIEW === '1';

export function isVisible(status: PageStatus | undefined): boolean {
  if (isPreviewBuild) return true;
  return status === 'published';
}
