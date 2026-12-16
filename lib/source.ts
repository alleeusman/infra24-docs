import { remarkMdxMermaid } from 'fumadocs-core/mdx-plugins';
import { llms, loader, update } from 'fumadocs-core/source';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { applyMdxPreset } from 'fumadocs-mdx/config';
import { defineDocs } from 'fumadocs-mdx/macro';
import { z } from 'zod';
import { docsRoute } from './site';
import { isVisible, PAGE_STATUSES } from './status';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    // Pages load only when rendered, so a page filtered out below is never rendered into the static output.
    async: true,
    mdxOptions: applyMdxPreset({
      // ```mermaid code blocks become <Mermaid chart="..." />
      remarkPlugins: (plugins) => [remarkMdxMermaid, ...plugins],
    }),
    schema: pageSchema.extend({
      // Required: a page without a valid status fails the build.
      status: z.enum(PAGE_STATUSES),
      // What must be released before this page can be published. People check it; nothing enforces it.
      requires: z
        .object({
          agent: z.string().optional(),
          backend: z.boolean().optional(),
          console: z.boolean().optional(),
        })
        .optional(),
      // Feature ids from the private feature map (logdeck-backend/docs/documentation/feature-map.md).
      features: z.array(z.string()).optional(),
    }),
  },
  meta: {
    schema: metaSchema,
  },
});

/**
 * The single filtered source. Navigation, search, sitemap, Markdown routes and static params all come from here,
 * so a page that is not visible in this build leaves no trace in the output.
 */
const visibleDocs = update(docs.toFumadocsSource())
  .files((files) => {
    const pages = files.filter((file) => file.type === 'page' && isVisible(file.data.status));
    // A folder's meta.json is kept only if a visible page sits somewhere below it, so an empty folder (and its
    // title) never shows up in navigation.
    const folderOf = (path: string) => path.split('/').slice(0, -1).join('/');
    const keepFolder = (dir: string) => dir === '' || pages.some((page) => page.path.startsWith(`${dir}/`));
    const metas = files.filter((file) => file.type === 'meta' && keepFolder(folderOf(file.path)));
    return [...pages, ...metas];
  })
  .build();

export const source = loader(visibleDocs, {
  baseUrl: docsRoute,
});

export function markdownUrl(page: { url: string }) {
  return `/llms.mdx${page.url}.md`;
}

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
  renderUrl: (item) => (/^\/.*\.(md|txt)$/.test(item.url) ? `/llms.mdx${item.url}` : item.url),
});
