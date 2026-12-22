// Popup dos CTAs de WhatsApp da Mentoria: coleta nome, e-mail e WhatsApp,
// registra o lead no Deskcomm pela ponte do servidor e abre a conversa no
// WhatsApp com mensagem personalizada. Falha no registro NUNCA trava a conversa.

import {
	LEAD_API_URL,
	buildWhatsappUrl,
	isLeadComplete,
	leadValidationError,
	validateLeadPosicao,
} from "../lib/whatsapp-lead";
import { trackAA } from "./mentoria-aa";

const dialog = document.querySelector<HTMLDialogElement>("[data-aa-lead-dialog]");
const form = dialog?.querySelector<HTMLFormElement>("[data-aa-lead-form]");
const statusNode = dialog?.querySelector<HTMLElement>("[data-aa-lead-status]");
const submitButton = dialog?.querySelector<HTMLButtonElement>("[data-aa-lead-submit]");
const phoneInput = form?.querySelector<HTMLInputElement>('[name="telefone"]');
let posicao = "";
let fallbackHref = "";
let sending = false;

function maskPhone(value: string): string {
	const digits = value.replace(/\D/g, "").slice(0, 11);
	if (!digits) return "";
	if (digits.length <= 2) return `(${digits}`;
	const area = digits.slice(0, 2);
	const subscriber = digits.slice(2);
	const firstGroupSize = subscriber.startsWith("9") ? 5 : 4;
	const number = subscriber.length > firstGroupSize
		? `${subscriber.slice(0, firstGroupSize)}-${subscriber.slice(firstGroupSize)}`
		: subscriber;
	return `(${area}) ${number}`;
}

phoneInput?.addEventListener("input", () => {
	const cursor = phoneInput.selectionStart ?? phoneInput.value.length;
	const digitsBeforeCursor = phoneInput.value.slice(0, cursor).replace(/\D/g, "").length;
	const masked = maskPhone(phoneInput.value);
	if (masked === phoneInput.value) return;
	phoneInput.value = masked;
	let nextCursor = 0;
	let digitsAtCursor = 0;
	while (nextCursor < masked.length && digitsAtCursor < digitsBeforeCursor) {
		if (/\d/.test(masked[nextCursor])) digitsAtCursor += 1;
		nextCursor += 1;
	}
	phoneInput.setSelectionRange(nextCursor, nextCursor);
});

function showStatus(message: string) {
	if (!statusNode) return;
	statusNode.hidden = false;
	statusNode.textContent = message;
	statusNode.focus();
}

function openWhatsApp(nome: string) {
	const url = buildWhatsappUrl(nome);
	const opened = window.open(url, "_blank", "noopener");
	if (!opened) window.location.assign(url);
}

// Sem JavaScript (ou sem <dialog>) o href wa.me original continua funcionando;
// com JS intercepta-se o clique e o popup abre no lugar.
document.querySelectorAll<HTMLAnchorElement>("[data-aa-lead-open]").forEach((link) => {
	link.addEventListener("click", (event) => {
		if (!dialog?.showModal) return;
		event.preventDefault();
		posicao = validateLeadPosicao(link.dataset.aaLeadOpen ?? "");
		fallbackHref = link.href;
		trackAA("aa_lead_open", { position: posicao });
		try {
			dialog.showModal();
			form?.querySelector<HTMLInputElement>('[name="nome"]')?.focus();
		} catch {
			window.location.assign(fallbackHref);
		}
	});
});

dialog?.querySelector<HTMLButtonElement>("[data-aa-lead-close]")?.addEventListener("click", () => dialog.close());
dialog?.addEventListener("click", (event) => {
	if (event.target === dialog) dialog.close();
});

form?.addEventListener("submit", (event) => {
	event.preventDefault();
	if (!form || sending) return;
	const getString = (name: string) => form.querySelector<HTMLInputElement>(`[name="${name}"]`)?.value ?? "";
	const input = { nome: getString("nome"), whatsapp: getString("telefone"), email: getString("email"), posicao };
	for (const field of form.querySelectorAll("input")) field.removeAttribute("aria-invalid");
	const validationError = leadValidationError(input);
	if (validationError) {
		form.querySelector(`[name="${validationError.field === "whatsapp" ? "telefone" : validationError.field}"]`)?.setAttribute("aria-invalid", "true");
		showStatus(validationError.message);
		return;
	}

	sending = true;
	form.setAttribute("aria-busy", "true");
	if (submitButton) submitButton.disabled = true;
	statusNode!.hidden = false;
	statusNode!.textContent = "Registrando seus dados e abrindo o WhatsApp…";

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 9_000);
	void fetch(LEAD_API_URL, {
		method: "POST",
		keepalive: true,
		signal: controller.signal,
		headers: { "Content-Type": "application/json", "X-Whatsapp-Lead": "1", Accept: "application/json" },
		body: JSON.stringify({
			nome: input.nome.trim(),
			email: input.email.trim().toLowerCase(),
			whatsapp: input.whatsapp,
			posicao: input.posicao,
			origem: window.location.href,
		}),
	}).then(async (response) => {
		const data: unknown = await response.json().catch(() => null);
		trackAA("aa_lead_submit", { position: posicao, resultado: response.ok && isLeadComplete(data) ? "registrado" : "falha" });
	}).catch(() => {
		trackAA("aa_lead_submit", { position: posicao, resultado: "falha" });
	}).finally(() => {
		clearTimeout(timer);
		// Fail-open: validado o formulário, a conversa abre com ou sem registro.
		openWhatsApp(input.nome);
	});
});
