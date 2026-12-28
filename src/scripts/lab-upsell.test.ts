import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const source = (relative: string) =>
	readFileSync(fileURLToPath(new URL(relative, import.meta.url)), "utf8");

describe("upsell pós-cadastro gratuito do LAB", () => {
	it("compõe rota noindex com layout e componentes da família LAB", () => {
		const page = source("../pages/lab/upsell/index.astro");
		expect(page).toContain('canonical="https://douglasgaspar.com/lab/upsell/"');
		expect(page).toMatch(/\snoindex/);
		expect(page).toContain('analytics={false}');
		for (const component of ["LabHeader", "LabUpsell", "LabFooter"]) {
			expect(page).toContain(`<${component}`);
		}
	});

	it("mostra a confirmação, oferta de R$ 29,99 e os benefícios solicitados", () => {
		const component = source("../components/LabUpsell.astro");
		for (const text of [
			"Cadastro confirmado",
			"Seu cadastro foi feito com sucesso",
			"R$ 29,99 por mês",
			"replays das aulas ao vivo",
			"Trindade da IA",
			"Método A.C.R.E.",
			"Todos os espaços",
			"Chat ilimitado",
			"Acesso às aulas em grupo",
		]) expect(component).toContain(text);
		expect(component).toContain("CHECKOUT_MONTHLY_URL");
		expect(component).not.toContain("semanal");
	});

	it("leva aos primeiros passos por rolagem e orienta a busca do e-mail", () => {
		const component = source("../components/LabUpsell.astro");
		expect(component).toContain('href="#lab-primeiros-passos"');
		expect(component).toContain('id="lab-primeiros-passos"');
		expect(component).not.toContain('href={SIGNUP_MEMBER_URL}');
		for (const text of [
			"Você recebeu um e-mail do WordPress",
			"escolha uma senha",
			"Troque sua senha",
			"dGaspar - [LAB] Detalhes de acesso",
			"Gmail",
			"Outlook",
			"Yahoo Mail",
			"iCloud Mail",
			"Proton Mail",
			"e-mail institucional ou outro provedor",
			"Já troquei minha senha. Entrar no LAB",
		]) expect(component).toContain(text);
		expect(component).toContain('target="_blank" rel="noopener noreferrer"');
		expect(component).toContain('url: `https://outlook.live.com/mail/0/search?q=${encodedSubject}`');
		expect(component).toContain('url: `https://mail.yahoo.com/d/search/keyword=${encodedSubject}`');
	});

	it("mantém uma frase de benefício acessível e movimento reduzido", () => {
		const component = source("../components/LabUpsell.astro");
		const script = source("./lab-upsell.ts");
		const css = source("../styles/lab-page.css");
		expect(component).toContain("data-lab-upsell-tagline");
		expect(component).toContain("aria-label={tagline}");
		expect(script).toContain("IntersectionObserver");
		expect(script).toContain("prefers-reduced-motion: reduce");
		expect(css).toContain(".lab-upsell-tagline.is-in .lab-upsell-word");
		expect(css).toContain("@media (prefers-reduced-motion: reduce)");
	});
});
