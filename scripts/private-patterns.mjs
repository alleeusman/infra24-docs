// Text that must never appear in this public repository's content.
// Keep the list short and specific: each entry says why it is private.
// A legitimate public use can be allowed per page with an `allow` entry (pattern source + page path).

export const PRIVATE_PATTERNS = [
  // Server-side secrets and settings of the platform (not the customer's agent settings).
  {
    re: /\b(JWT_SECRET|CONTACT_POINTS_KEY|TWO_FACTOR_ENCRYPTION_KEY|DATABASE_URL|SUPER_ADMIN_PASSWORD|SMTP_PASSWORD|DB_PASSWORD)\b/,
    why: 'platform secret name',
  },
  {
    re: /\b(LOKI_URL|VM_URL|TEMPO_URL|TEMPO_OTLP_URL|REDIS_URL|INGEST_BUDGETS|INGEST_ENFORCE)\b/,
    why: 'internal service setting',
  },
  // Internal infrastructure.
  { re: /\/opt\/logdeck|\/etc\/logdeck\/|api\.env\b|logdeck-api\.service/, why: 'production server path' },
  { re: /\b34\.233\.7\.240\b|stack360\.co\b/, why: 'production host or old domain' },
  {
    re: /\b(?:10|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}(?:\.\d{1,3})?:(?:3100|3200|4418|5432|6379|8428|9095)\b/,
    why: 'internal store address',
  },
  { re: /\b(?:localhost|127\.0\.0\.1):(?:3100|3200|4418|5000|5432|6379|8428|9095|9096)\b/, why: 'internal store port' },
  { re: /\b(Loki|VictoriaMetrics|Tempo)\b/, why: 'private architecture (storage backends)' },
  // Platform-admin and internal API surface.
  { re: /\/api\/superadmin|\bsuper_admin\b|\bsuperadmin\b/i, why: 'platform-admin surface' },
  {
    re: /\/api\/(?!agent\/install\.sh\b|health\b)[a-z]/,
    why: 'internal REST endpoint (only /api/agent/install.sh and /api/health are public)',
  },
  {
    re: /\/docs\/documentation\/|feature-map\.md|audit-issues\.md|releases\.md/,
    why: 'private documentation reference',
  },
  // Credentials.
  { re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/, why: 'private key' },
  {
    re: /\b(AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|xox[baprs]-[A-Za-z0-9-]{10,}|sk-[A-Za-z0-9]{20,})\b/,
    why: 'credential-shaped token',
  },
  { re: /hooks\.slack\.com\/services\/T[A-Z0-9]+\/B[A-Z0-9]+\/[A-Za-z0-9]+/, why: 'real Slack webhook URL' },
  // Commercial and compliance claims need approval before they appear.
  {
    re: /\b(SOC ?2|ISO ?27001|HIPAA|GDPR[- ]compliant|uptime SLA|\d+(\.\d+)?% uptime|per month|\/mo\b|pricing)\b/i,
    why: 'commercial or compliance claim (needs approval)',
  },
];

// Explicit exceptions: { pattern: <source of the regex above>, file: <path relative to content/docs> }.
export const ALLOW = [
  // Example: { pattern: 'pricing', file: 'reference/faq.mdx' },
];
