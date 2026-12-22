// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initMentoria, trackAA } from "./mentoria-aa";

const output = [".cloudflare/output/v1/workers/default/assets", "dist"].find((dir) =>
  existsSync(resolve(dir, "mentoria-agencia-agentica/index.html")),
);
if (!output) throw new Error("Execute npm run build antes de validar a mentoria.");
const html = readFileSync(resolve(output, "mentoria-agencia-agentica/index.html"), "utf8");
const page = new DOMParser().parseFromString(html, "text/html");

describe("Prévia da Mentoria AA", () => {
  it("mantém uma navegação, âncoras válidas e a prévia fora do índice", () => {
    expect(page.documentElement.lang).toBe("pt-BR");
    expect(page.title).toBe("Mentoria Agência Agêntica com Douglas Gaspar");
    expect(page.querySelector("h1")?.textContent?.replace(/\s+/g, " ")).toContain(
      "Monte sua agência de marketing com agentes de IA",
    );
    expect(page.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      "https://douglasgaspar.com/mentoria-agencia-agentica/",
    );
    expect(page.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, nofollow");
    expect(readFileSync(resolve(output, "sitemap.xml"), "utf8")).not.toContain("mentoria-agencia-agentica");
    for (const selector of ["h1", "main", "header", "nav", "footer"]) {
      expect(page.querySelectorAll(selector)).toHaveLength(1);
    }
    page.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
      expect(page.getElementById(link.hash.slice(1))).not.toBeNull();
    });
    expect(page.querySelector("textarea,iframe")).toBeNull();
    const leadDialog = page.querySelector("[data-aa-lead-dialog]");
    expect(page.querySelectorAll("form")).toHaveLength(1);
    expect([...leadDialog!.querySelectorAll("input")].map((input) => input.name)).toEqual(["nome", "email", "telefone"]);
    expect(leadDialog?.querySelector("[data-aa-lead-form]")?.getAttribute("action")).toBe("/api/whatsapp-lead");
  });

  it("entrega as três bases, seus logos e as dez respostas no HTML inicial", () => {
    const bases = [...page.querySelectorAll(".aa-demo details")];
    expect(bases.map((base) => base.querySelector("h3")?.textContent)).toEqual([
      "Seu CRM autônomo",
      "Automações e agentes no n8n",
      "Seu gerente autônomo de marketing",
    ]);
    expect(bases[0].hasAttribute("open")).toBe(true);
    const logos = bases.map((base) => base.querySelector("img"));
    expect(logos.map((logo) => logo?.alt)).toEqual(["Deskcomm CRM", "n8n", "A.C.R.E. System"]);
    for (const logo of logos) {
      expect(existsSync(resolve(output, `.${logo?.getAttribute("src")}`))).toBe(true);
    }
    expect(page.querySelectorAll("#duvidas details:not([name]) > summary")).toHaveLength(10);
    const respostas = page.querySelectorAll("#duvidas details > p");
    expect(respostas).toHaveLength(10);
    expect(respostas[5].textContent).toContain(
      "Com 1 ano de acesso ao LAB dGaspar, incluído como bônus, você terá acesso ao curso.",
    );
    expect(respostas[7].textContent).toContain("O Deskcomm CRM e o n8n são gratuitos.");
    expect(respostas[7].textContent).toContain("R$ 90 por mês para as duas ferramentas");
    expect(respostas[7].textContent).toContain("conta do ChatGPT");
    expect(respostas[7].textContent).toContain("calcular o custo anual das ferramentas");
  });

  it("separa cinco encontros dos três bônus com prazos e acessos corretos", () => {
    expect([...page.querySelectorAll(".aa-program h3")].map((heading) => heading.textContent)).toEqual([
      "Preparar os acessos e definir o projeto",
      "Organizar o atendimento no Deskcomm CRM",
      "Criar e testar os fluxos no n8n",
      "Testar as três ferramentas juntas",
      "Revisar o plano e criar uma campanha",
    ]);
    const bonus = page.querySelectorAll("#investimento li");
    expect(bonus).toHaveLength(3);
    expect(bonus[0].textContent).toContain("30 dias depois do quinto encontro");
    expect(bonus[1].textContent).toContain("3 meses de acesso ao A.C.R.E. System");
    expect(bonus[2].textContent).toContain("1 ano de acesso ao LAB dGaspar");
    expect(page.querySelector("#investimento")?.textContent).toContain("R$ 701,00");
    expect(page.querySelector(".aa-jump")?.getAttribute("href")).toBe("#preco");
    expect(page.querySelector("#preco .aa-price")?.textContent).toBe("R$ 3.299,00");
    expect(page.querySelector("#investimento s")?.textContent).toBe("R$ 4.000,00");
    expect(page.querySelector("#investimento")?.textContent).not.toContain("Curso Método");
    expect(page.querySelector("#duvidas")?.textContent).toContain("30 dias após o quinto encontro");
    for (const id of ["inicio", "investimento", "duvidas", "conversa"]) {
      expect(page.getElementById(id)?.textContent).toContain("R$ 3.299,00");
    }
  });

  it("abre o mesmo texto editável nas cinco posições sem depender de script", () => {
    const links = [...page.querySelectorAll<HTMLAnchorElement>('a[href^="https://wa.me/"]')];
    expect(links.map((link) => link.dataset.aaPosition)).toEqual(["hero", "demo", "frase", "oferta", "final"]);
    const mensagem =
      "Olá, Douglas! Vi a Mentoria Agência Agêntica por R$ 3.299,00. Podemos conversar sobre como aplicar a IA no meu negócio?";
    for (const link of links) {
      expect(link.href).toBe("https://wa.me/5522992182524?text=" + encodeURIComponent(mensagem));
      expect(new URL(link.href).searchParams.get("text")).toBe(mensagem);
      const textos: Record<string, string> = {
        hero: "Quero Ter Minha Agência Agêntica",
        demo: "Falar no WhatsApp",
        frase: "Quero criar minha primeira campanha",
      };
      expect(link.textContent?.trim()).toBe(textos[link.dataset.aaPosition!] ?? "Falar com Douglas no WhatsApp");
      expect(link.querySelector('img[alt=""]')).not.toBeNull();
    }
  });
});

describe("Interações locais da mentoria", () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  });

  it("troca de etapa, registra apenas dados controlados e mede o preço uma vez", async () => {
    document.body.innerHTML = page.body.innerHTML;
    const track = vi.fn();
    vi.stubGlobal("umami", { track });
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("width"),
      addEventListener: vi.fn(),
    }));
    const observed = new Set<Element>();
    let intersect: IntersectionObserverCallback;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          if (!observed.size) intersect = callback;
        }
        observe(el: Element) {
          observed.add(el);
        }
        unobserve(el: Element) {
          observed.delete(el);
        }
      },
    );
    initMentoria();
    const price = document.querySelector(".aa-price")!;
    expect(observed.has(price)).toBe(true);
    intersect!(
      [{ target: price, isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
    expect(observed.has(price)).toBe(false);
    document.querySelectorAll("button[role=tab]")[2].dispatchEvent(new MouseEvent("click"));
    expect(document.querySelector('[role=tabpanel][aria-hidden="false"]')?.textContent).toContain(
      "Seu gerente autônomo de marketing",
    );
    const faq = document.querySelector<HTMLDetailsElement>(".aa-faq details")!;
    faq.open = true;
    await vi.waitFor(() => expect(track).toHaveBeenCalledWith("aa_faq_open", { index: "1" }));
    const cta = document.querySelector(".aa-cta")!;
    cta.addEventListener("click", (e) => e.preventDefault());
    cta.dispatchEvent(new MouseEvent("click", { cancelable: true }));
    expect(track.mock.calls).toEqual([
      ["aa_offer_view", {}],
      ["aa_demo_step", { step: "3" }],
      ["aa_faq_open", { index: "1" }],
      ["aa_whatsapp_click", { position: "hero" }],
    ]);
  });

  it("tolera ausência, bloqueio e rejeição da medição", () => {
    for (const track of [
      undefined,
      () => {
        throw new Error();
      },
      () => Promise.reject(new Error()),
    ]) {
      vi.stubGlobal("umami", track && { track });
      expect(() => trackAA("aa_whatsapp_click", { position: "final" })).not.toThrow();
    }
  });

  it("mantém a etapa escolhida pelo teclado ao trocar para a tela menor", () => {
    document.body.innerHTML = page.body.innerHTML;
    const viewport = new EventTarget();
    const desktop = Object.assign(viewport, { matches: true });
    vi.stubGlobal("matchMedia", (query: string) =>
      query === "(width > 900px)" ? desktop : { matches: true },
    );
    initMentoria();
    const tabs = document.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs[0].focus();
    tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "End" }));
    expect(document.activeElement).toBe(tabs[2]);
    expect(tabs[2].getAttribute("aria-selected")).toBe("true");
    desktop.matches = false;
    viewport.dispatchEvent(new Event("change"));
    const open = document.querySelectorAll(".aa-demo details[open]");
    expect(open).toHaveLength(1);
    expect(open[0].textContent).toContain("Seu gerente autônomo de marketing");
    expect(open[0].querySelector(".aa-sheet")?.hasAttribute("aria-hidden")).toBe(false);
  });
});
