// Popup de captura da Mentoria Agência Agêntica — coleta nome, e-mail e
// WhatsApp, registra o lead no Deskcomm (via ponte no servidor) e redireciona
// para a conversa no WhatsApp já com mensagem personalizada. Se o registro
// falhar, o redirecionamento acontece mesmo assim.

import { whatsappLink } from "./contact-links";
import { normalizeSignupPhone } from "./lab-signup";

/** Ponte same-origin: a URL e o segredo do Deskcomm ficam só no servidor. */
export const LEAD_API_URL = "/api/whatsapp-lead";

export type LeadInput = {
	nome: string;
	email: string;
	whatsapp: string;
	posicao: string;
};

export type LeadPayload = {
	name: string;
	email: string;
	whatsapp: string;
	origem: string;
	posicao_cta: string;
};

/** Aceita só as cinco posições reais do CTA da página da mentoria. */
const POSICOES = ["hero", "demo", "frase", "oferta", "final"] as const;

export function leadValidationError(input: LeadInput): { field: "nome" | "whatsapp" | "email"; message: string } | null {
	if (input.nome.trim().length < 3 || input.nome.length > 200) return { field: "nome", message: "Informe o seu nome completo (3 a 200 caracteres)." };
	if (!normalizeSignupPhone(input.whatsapp)) return { field: "whatsapp", message: "Informe um WhatsApp válido com DDD." };
	if (input.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email.trim())) return { field: "email", message: "Informe um e-mail válido." };
	return null;
}

export function validateLeadPosicao(value: string): string {
	return (POSICOES as readonly string[]).includes(value) ? value : "";
}

/** Corpo enviado à fonte de webhook do Deskcomm (aliases name/whatsapp/email). */
export function buildLeadPayload(input: LeadInput, origem: string): LeadPayload {
	return {
		name: input.nome.trim(),
		email: input.email.trim().toLowerCase(),
		whatsapp: `+${normalizeSignupPhone(input.whatsapp) ?? ""}`,
		origem: origem.slice(0, 500),
		posicao_cta: validateLeadPosicao(input.posicao),
	};
}

/** Mensagem que já vem escrita na conversa, com o primeiro nome de quem preencheu. */
export function buildWhatsappUrl(nome: string): string {
	const telefone = new URL(whatsappLink).pathname.replace(/\D/g, "");
	const primeiroNome = nome.trim().split(/\s+/)[0] ?? "";
	const mensagem = `Olá, sou ${primeiroNome}. Vim da página da Mentoria Agência Agêntica e quero conversar sobre como aplicar a IA no meu negócio.`;
	return `https://wa.me/${telefone}?text=${encodeURIComponent(mensagem)}`;
}

export function isLeadComplete(data: unknown): boolean {
	return typeof data === "object" && data !== null &&
		"ok" in data && data.ok === true &&
		"status" in data && data.status === "completed";
}
