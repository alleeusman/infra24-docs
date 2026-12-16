import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { LogoLockup } from '@/components/brand/logo';
import { site } from './site';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <LogoLockup />,
      url: '/',
    },
    links: [
      {
        text: 'Documentation',
        url: '/docs',
        active: 'nested-url',
      },
      {
        text: 'Open Infra24',
        url: site.productUrl,
        external: true,
      },
    ],
  };
}
