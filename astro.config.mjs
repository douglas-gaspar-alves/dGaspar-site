// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  experimental: { parallelPrerender: true, incrementalBuild: true, clientPrerender: true },
  adapter: cloudflare(),
  site: 'https://douglasgaspar.com',
});
