import { Callout } from 'fumadocs-ui/components/callout';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { DocsSections } from '@/components/docs/docs-sections';
import { Mermaid } from '@/components/docs/mermaid';
import { Prerequisites } from '@/components/docs/prerequisites';
import { Screenshot } from '@/components/docs/screenshot';

/**
 * Components available in every MDX page without importing them:
 * Callout, Cards/Card, Steps/Step, Tabs/Tab, Mermaid (or a ```mermaid block), Prerequisites,
 * Screenshot (console screenshots from assets/screenshots/), and zoomable images.
 */
export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    img: (props) => <ImageZoom {...(props as React.ComponentProps<typeof ImageZoom>)} />,
    Callout,
    Card,
    Cards,
    Step,
    Steps,
    Tab,
    Tabs,
    Mermaid,
    Prerequisites,
    Screenshot,
    DocsSections,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
