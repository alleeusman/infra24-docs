import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  // Static export: the `out/` folder is the whole site (Cloudflare Pages, or any static host).
  output: 'export',
  reactStrictMode: true,
  images: { unoptimized: true },
  // Pin the workspace root to this project (a lockfile higher up must not be picked up).
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
};

export default withMDX(config);
