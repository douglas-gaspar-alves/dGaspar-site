// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initMentoria, trackAA } from "./mentoria-aa";

const output = [".cloudflare/output/v1/workers/default/assets", "dist"].find((dir) =>
  existsSync(resolve(dir, "mentoria-acre/index.html")),
);
if (!output) throw new Error("Execute npm run build antes de validar a mentoria.");
const html = readFileSync(resolve(output, "mentoria-acre/index.html"), "utf8");
const page = new DOMParser().parseFromString(html, "text/html");

describe("Prévia da Mentoria AA", () => {
  it("mantém uma navegação, âncoras válidas e a prévia fora do índice", () => {
    expect(page.documentElement.lang).toBe("pt-BR");
    expect(page.title).toBe("Mentoria AA | Agência Agentica com Douglas Gaspar");
    expect(page.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      "https://douglasgaspar.com/mentoria-acre/",
    );
    expect(page.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, nofollow");
    expect(readFileSync(resolve(output, "sitemap.xml"), "utf8")).not.toContain("mentoria-acre");
    for (const selector of ["h1", "main", "header", "nav", "footer"]) {
      expect(page.querySelectorAll(selector)).toHaveLength(1);
    }
    page.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
      expect(page.getElementById(link.hash.slice(1))).not.toBeNull();
    });
    expect(page.querySelector("form,input,textarea,iframe")).toBeNull();
  });

  it("entrega a demonstração simulada e as dez respostas no HTML inicial", () => {
    const steps = page.querySelectorAll(".aa-demo details");
    expect(steps).toHaveLength(4);
    expect(steps[0].hasAttribute("open")).toBe(true);
    expect(page.querySelector("#inicio")?.textContent).toContain("Exemplo simulado · Curso Método A.C.R.E.");
    expect(steps[1].textContent).toContain("Fonte · Ementa e caderno do curso");
    expect(steps[2].textContent).toContain("Douglas revisa e decide o que enviar");
    expect(steps[3].textContent).toContain("Cenário didático com números fictícios");
    expect(page.querySelectorAll("#duvidas details:not([name]) > summary")).toHaveLength(10);
    expect(page.querySelectorAll("#duvidas details > p")).toHaveLength(10);
  });

  it("separa cinco encontros dos três bônus com prazos e acessos corretos", () => {
    expect(page.querySelectorAll(".aa-program li")).toHaveLength(5);
    const bonus = page.querySelectorAll("#investimento li");
    expect(bonus).toHaveLength(3);
    expect(bonus[0].textContent).toContain("Trinta dias depois do quinto encontro");
    expect(bonus[1].textContent).toContain("3 meses de acesso garantido ao A.C.R.E. System");
    expect(bonus[2].textContent).toContain("1 ano de acesso ao LAB dGaspar");
    expect(page.querySelector("#investimento")?.textContent).not.toContain("Curso Método");
    expect(page.querySelector("#duvidas")?.textContent).toContain("30 dias após o quinto encontro");
    for (const id of ["inicio", "investimento", "duvidas", "conversa"]) {
      expect(page.getElementById(id)?.textContent).toContain("R$ 3.299,00");
    }
  });

  it("abre o mesmo texto editável nas quatro posições sem depender de script", () => {
    const links = [...page.querySelectorAll<HTMLAnchorElement>('a[href^="https://wa.me/"]')];
    expect(links.map((link) => link.dataset.aaPosition)).toEqual(["hero", "demo", "oferta", "final"]);
    const mensagem =
      "Olá, Douglas! Quero conversar sobre a Mentoria AA de R$ 3.299,00. A tarefa que mais se repete no meu marketing é…";
    for (const link of links) {
      expect(link.href).toBe("https://wa.me/5522992182524?text=" + encodeURIComponent(mensagem));
      expect(new URL(link.href).searchParams.get("text")).toBe(mensagem);
      expect(link.textContent?.trim()).toBe("Quero conversar sobre a mentoria");
      expect(link.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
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
      matches: query.includes("768px"),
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
      "Douglas revisa",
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
});
