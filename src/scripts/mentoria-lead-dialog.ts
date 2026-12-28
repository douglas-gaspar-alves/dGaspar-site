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
const steps = [...(form?.querySelectorAll<HTMLElement>("[data-aa-lead-step]") ?? [])];
const progress = form?.querySelector<HTMLElement>("[data-aa-lead-progress]");
const backButton = form?.querySelector<HTMLButtonElement>("[data-aa-lead-back]");
let currentStep = 1;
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

function openWhatsApp(nome: string) {
	const url = buildWhatsappUrl(nome);
	const opened = window.open(url, "_blank", "noopener");
	if (!opened) window.location.assign(url);
}

function readLead(form: HTMLFormElement) {
	const data = new FormData(form);
	const value = (key: string) => String(data.get(key) ?? "").trim();
	const crm = value("crm");
	return {
		nome: value("nome"), email: value("email"), whatsapp: value("telefone"), posicao,
		crm, crm_nome: crm === "sim" ? value("crm_nome") : "",
		equipe_marketing: value("equipe_marketing"),
	};
}

function stepComplete(input: ReturnType<typeof readLead>) {
	if (leadValidationError(input)) return false;
	if (currentStep === 1) return true;
	if (!input.crm || (input.crm === "sim" && !input.crm_nome)) return false;
	return currentStep === 2 || Boolean(input.equipe_marketing);
}

function updateControls() {
	if (!form || !submitButton) return;
	const input = readLead(form);
	const nameField = form.querySelector<HTMLElement>("[data-aa-crm-name]");
	const explanation = form.querySelector<HTMLElement>("[data-aa-crm-explanation]");
	const nameInput = form.querySelector<HTMLInputElement>('[name="crm_nome"]');
	if (nameField) nameField.hidden = input.crm !== "sim";
	if (nameInput) nameInput.required = input.crm === "sim";
	if (explanation) explanation.hidden = input.crm !== "nao_sei";
	submitButton.disabled = sending || !stepComplete(input);
	if (backButton) backButton.disabled = sending;
}

function showStep(step: number) {
	currentStep = step;
	steps.forEach((node) => { node.hidden = Number(node.dataset.aaLeadStep) !== step; });
	if (progress) progress.textContent = `Passo ${step} de 3`;
	if (backButton) backButton.hidden = step === 1;
	if (submitButton) {
		submitButton.querySelector("span")!.textContent = step === 3 ? "Falar no WhatsApp" : "Continuar";
		submitButton.querySelector("img")!.hidden = step !== 3;
	}
	updateControls();
	const active = steps[step - 1];
	(active.querySelector<HTMLInputElement>("input:checked") ?? active.querySelector("input"))?.focus();
}

form?.addEventListener("input", updateControls);
form?.addEventListener("change", updateControls);
backButton?.addEventListener("click", () => showStep(currentStep - 1));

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
			showStep(currentStep);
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
	const input = readLead(form);
	if (!stepComplete(input)) return;
	if (currentStep < 3) {
		showStep(currentStep + 1);
		return;
	}

	sending = true;
	form.setAttribute("aria-busy", "true");
	updateControls();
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
			...input,
			email: input.email.toLowerCase(),
			origem: window.location.href,
		}),
	}).then(async (response) => {
		const data: unknown = await response.json().catch(() => null);
		trackAA("aa_lead_submit", { position: posicao, resultado: response.ok && isLeadComplete(data) ? "registrado" : "falha" });
	}).catch(() => {
		trackAA("aa_lead_submit", { position: posicao, resultado: "falha" });
	}).finally(() => {
		clearTimeout(timer);
		sending = false;
		form.removeAttribute("aria-busy");
		statusNode!.hidden = true;
		updateControls();
		openWhatsApp(input.nome);
	});
});
