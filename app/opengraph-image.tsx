import { ImageResponse } from 'next/og';
import { site } from '@/lib/site';

export const dynamic = 'force-static';
export const alt = site.docsName;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** One static social card for the whole site, in the console's dark palette. */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: '#0b0c0e',
        color: '#e6e8eb',
        padding: 72,
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 12,
            background: '#c4f042',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ width: 14, height: 36, borderRadius: 2, background: '#0b0c0e' }} />
        </div>
        <div style={{ fontSize: 40, fontWeight: 600 }}>{site.name}</div>
        <div
          style={{
            fontSize: 22,
            color: '#8a919c',
            border: '1px solid #2f333b',
            borderRadius: 6,
            padding: '4px 12px',
          }}
        >
          Docs
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 64, fontWeight: 600, letterSpacing: -2 }}>Monitor your servers and applications</div>
        <div style={{ fontSize: 28, color: '#8a919c' }}>docs.infra24.io</div>
      </div>
    </div>,
    size,
  );
}
