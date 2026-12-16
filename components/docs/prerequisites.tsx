import { CalloutContainer, CalloutDescription, CalloutTitle } from 'fumadocs-ui/components/callout';
import { ListChecks } from 'lucide-react';
import type { ReactNode } from 'react';

/** "Before you begin" box. Put a short Markdown list inside. */
export function Prerequisites({ title = 'Before you begin', children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <CalloutContainer
      type="info"
      icon={<ListChecks className="size-4 text-[var(--i24-accent)]" />}
      className="i24-prereq"
    >
      <CalloutTitle>{title}</CalloutTitle>
      <CalloutDescription>{children}</CalloutDescription>
    </CalloutContainer>
  );
}
