import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { isPreviewBuild } from '@/lib/status';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  if (isPreviewBuild) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
