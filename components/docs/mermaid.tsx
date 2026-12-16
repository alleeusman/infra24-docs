'use client';

import { useTheme } from 'next-themes';
import { useEffect, useId, useState } from 'react';

/**
 * Renders a ```mermaid code block (converted by remarkMdxMermaid). Mermaid is loaded only on pages that use it.
 * Colours follow the Infra24 palette and the active theme.
 */
export function Mermaid({ chart }: { chart: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const dark = resolvedTheme !== 'light';

    import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          fontFamily: 'var(--font-inter), ui-sans-serif, system-ui, sans-serif',
          theme: 'base',
          themeVariables: dark
            ? {
                background: '#121418',
                primaryColor: '#181b20',
                primaryBorderColor: '#2f333b',
                primaryTextColor: '#e6e8eb',
                lineColor: '#8a919c',
                secondaryColor: '#1d2026',
                tertiaryColor: '#121418',
                clusterBkg: '#121418',
                clusterBorder: '#23262d',
                edgeLabelBackground: '#121418',
              }
            : {
                background: '#ffffff',
                primaryColor: '#f6f7f8',
                primaryBorderColor: '#d2d6dc',
                primaryTextColor: '#14161a',
                lineColor: '#5b626d',
                secondaryColor: '#f1f3f5',
                tertiaryColor: '#ffffff',
                clusterBkg: '#f9fafb',
                clusterBorder: '#e3e5e9',
                edgeLabelBackground: '#ffffff',
              },
        });
        const { svg: rendered } = await mermaid.render(
          `mermaid-${id}-${dark ? 'd' : 'l'}`,
          chart.replaceAll('\\n', '\n'),
        );
        if (!cancelled) setSvg(rendered);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [chart, id, resolvedTheme]);

  if (failed) {
    return (
      <pre className="overflow-x-auto rounded-md border p-4 text-sm">
        <code>{chart}</code>
      </pre>
    );
  }

  return (
    <figure className="i24-diagram not-prose my-6 overflow-x-auto rounded-md border bg-fd-card p-4">
      {svg ? (
        <div
          className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG rendered by mermaid (securityLevel 'strict') from repo-authored diagrams
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="h-40 animate-pulse rounded bg-fd-muted" role="status" aria-label="Loading diagram" />
      )}
    </figure>
  );
}
