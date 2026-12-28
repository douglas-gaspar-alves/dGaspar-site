import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  AFS_ANALYTICS_SITE_ID,
  AFS_CONTAINER_ID,
  AFS_EDGE_HOST,
} from "../lib/agentfirststack";

// Suíte da medição AgentFirstStack — cobre o contrato entre a lib, o
// componente, o layout e o HTML compilado. GA4 e Meta Pixel são carregados
// pelo container de tags (mesmos IDs de antes); os snippets fixos saíram
// para não disparar duas vezes. As páginas com `analytics={false}` seguem
// sem medição alguma.

const source = (relative: string) => readFileSync(fileURLToPath(new URL(relative, import.meta.url)), "utf8");
const exists = (relative: string) => existsSync(fileURLToPath(new URL(relative, import.meta.url)));

// O adapter Cloudflare atual escreve o HTML em .cloudflare/output (assets do Worker).
const homeBuilt = "../../.cloudflare/output/v1/workers/default/assets/index.html";
const upsellBuilt = "../../.cloudflare/output/v1/workers/default/assets/lab/upsell/index.html";
const buildReady = "build de produção pendente — rode `npm run build`";

describe("medição AgentFirstStack do site", () => {
  it("expõe o site, o container e o domínio first-party do projeto", () => {
    expect(AFS_ANALYTICS_SITE_ID).toBe("site_1zt4nkn6a20wjcsb");
    expect(AFS_CONTAINER_ID).toBe("ctr_bmhdfcm7ksg5bnpc");
    expect(AFS_EDGE_HOST).toBe("edge.douglasgaspar.com");
  });

  it("carrega tags e analytics do próprio domínio, tags primeiro", () => {
    const component = source("../components/AgentFirstStack.astro");
    expect(component).toContain("https://${AFS_EDGE_HOST}/_t/c/${AFS_CONTAINER_ID}.js");
    expect(component).toContain("https://${AFS_EDGE_HOST}/_a/s.js");
    expect(component).toContain("data-site={AFS_ANALYTICS_SITE_ID}");
    expect(component.indexOf("/_t/c/")).toBeLessThan(component.indexOf("/_a/s.js"));
  });

  it("injeta a medição no head do layout com opt-out por página", () => {
    const layout = source("../layouts/SiteLayout.astro");
    expect(layout).toContain('import AgentFirstStack from "../components/AgentFirstStack.astro"');
    expect(layout).toContain("analytics && <AgentFirstStack />");
    expect(layout).toContain("analytics = true,");
    expect(layout).toContain("analytics?: boolean;");
    expect(layout).not.toContain("GoogleAnalytics");
    expect(layout).not.toContain("MetaPixel");
  });

  it("publica os snippets first-party no HTML compilado da Home, sem os snippets antigos", () => {
    expect(exists(homeBuilt), buildReady).toBe(true);
    const html = source(homeBuilt);
    expect(html).toContain(`https://edge.douglasgaspar.com/_t/c/ctr_bmhdfcm7ksg5bnpc.js`);
    expect(html).toContain(`https://edge.douglasgaspar.com/_a/s.js`);
    expect(html).toContain(`data-site="site_1zt4nkn6a20wjcsb"`);
    expect(html).not.toContain("googletagmanager.com/gtag/js");
    expect(html).not.toContain("connect.facebook.net/en_US/fbevents.js");
  });

  it("não publica medição na página de pós-compra (analytics={false})", () => {
    expect(exists(upsellBuilt), buildReady).toBe(true);
    const html = source(upsellBuilt);
    expect(html).not.toContain("edge.douglasgaspar.com/_t/c/");
    expect(html).not.toContain("edge.douglasgaspar.com/_a/s.js");
    expect(html).not.toContain("googletagmanager.com/gtag/js");
    expect(html).not.toContain("connect.facebook.net/en_US/fbevents.js");
  });
});
