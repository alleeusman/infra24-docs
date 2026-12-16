import type { LucideIcon } from 'lucide-react';
import { Activity, Bell, BookOpen, Gauge, Rocket, ScrollText, Server, Terminal } from 'lucide-react';

/**
 * Landing page content. Each link points at a docs path; links whose page isn't in the current build are dropped,
 * and an area with no remaining links is hidden. Add an area here when its first page is published.
 */
export type LandingLink = { title: string; href: string; description?: string };
export type LandingArea = { title: string; description: string; icon: LucideIcon; links: LandingLink[] };

export const startHere: (LandingLink & { icon: LucideIcon })[] = [
  {
    title: 'Introduction',
    href: '/docs/get-started/introduction',
    description: 'What Infra24 collects and how data reaches your workspace.',
    icon: BookOpen,
  },
  {
    title: 'Quick start',
    href: '/docs/get-started/quickstart',
    description: 'From a new workspace to your first log lines.',
    icon: Rocket,
  },
  {
    title: 'Install the agent',
    href: '/docs/agent/install',
    description: 'Requirements, the one-line install and how to check it.',
    icon: Terminal,
  },
];

export const areas: LandingArea[] = [
  {
    title: 'Agent',
    description: 'Install, configure and update the agent on your servers.',
    icon: Server,
    links: [{ title: 'Install the agent', href: '/docs/agent/install' }],
  },
  {
    title: 'Logs',
    description: 'Collect logs from files, journald and Docker, then search and follow them.',
    icon: ScrollText,
    links: [{ title: 'Explore logs', href: '/docs/logs/explore' }],
  },
  {
    title: 'Metrics and dashboards',
    description: 'Host metrics, service checks and dashboards.',
    icon: Gauge,
    links: [],
  },
  {
    title: 'Application performance',
    description: 'Trace requests with OpenTelemetry and find slow endpoints.',
    icon: Activity,
    links: [{ title: 'APM overview', href: '/docs/apm/overview' }],
  },
  {
    title: 'Alerts',
    description: 'Built-in and custom alert rules, notifications and silences.',
    icon: Bell,
    links: [],
  },
];
