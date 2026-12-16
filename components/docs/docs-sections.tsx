import type { Node } from 'fumadocs-core/page-tree';
import Link from 'next/link';
import { source } from '@/lib/source';

type PageNode = Extract<Node, { type: 'page' }>;
type FolderNode = Extract<Node, { type: 'folder' }>;

function pagesIn(folder: FolderNode): PageNode[] {
  const pages: PageNode[] = [];
  if (folder.index) pages.push(folder.index);
  for (const child of folder.children) {
    if (child.type === 'page') pages.push(child);
    if (child.type === 'folder') pages.push(...pagesIn(child));
  }
  return pages;
}

/**
 * Lists the sections and pages that exist in this build. Because it reads the filtered source, it never links to a
 * page that is not published.
 */
export function DocsSections({ exclude = ['qa-fixtures'] }: { exclude?: string[] }) {
  const tree = source.getPageTree();
  const folders = tree.children.filter(
    (node): node is FolderNode =>
      node.type === 'folder' && !exclude.some((name) => String(node.$id ?? '').includes(name)),
  );
  const sections = folders.map((folder) => ({ folder, pages: pagesIn(folder) })).filter((s) => s.pages.length > 0);

  if (sections.length === 0) {
    return (
      <p className="text-fd-muted-foreground">
        Guides appear here as each feature is confirmed live. Use the search (<kbd>⌘</kbd> <kbd>K</kbd>) to find what is
        already published.
      </p>
    );
  }

  return (
    <div className="not-prose my-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
      {sections.map(({ folder, pages }) => (
        <section key={String(folder.$id)}>
          <h2 className="mb-2 text-sm font-semibold text-fd-foreground">{folder.name}</h2>
          <ul className="space-y-1.5">
            {pages.map((page) => (
              <li key={page.url}>
                <Link
                  href={page.url}
                  className="text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground"
                >
                  {page.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
