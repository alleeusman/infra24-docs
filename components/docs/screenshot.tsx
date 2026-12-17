/**
 * A console screenshot. `file` is a path under `assets/screenshots/`. The build copies only the screenshots that
 * visible pages use into `public/screenshots/` (see scripts/sync-screenshots.mjs), so an image used only by a draft
 * or unreleased page never reaches the published site.
 */
export function Screenshot({ file, alt, caption }: { file: string; alt: string; caption?: string }) {
  const src = `/screenshots/${file}`;
  return (
    <figure className="i24-screenshot not-prose my-6">
      <a href={src} target="_blank" rel="noreferrer" title="Open full size">
        {/* biome-ignore lint/performance/noImgElement: static export with unoptimized images; next/image adds nothing but required sizes */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="w-full rounded-lg border border-fd-border"
        />
      </a>
      {caption ? <figcaption className="mt-2 text-sm text-fd-muted-foreground">{caption}</figcaption> : null}
    </figure>
  );
}
