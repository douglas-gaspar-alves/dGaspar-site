import { bindings, defineConfig } from '@cloudflare/config/public';

export default defineConfig({
  worker: {
    name: 'dgaspar-site',
    compatibilityDate: '2026-10-21',
    env: {
      BOT_METRICS: bindings.analyticsEngineDataset({ name: 'dgaspar_bots' }),
    },
  },
});
