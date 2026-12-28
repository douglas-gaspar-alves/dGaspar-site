import { buildLeadPayload, leadValidationError, validateLeadPosicao } from "../../src/lib/whatsapp-lead";
import { sendAfsAnalyticsEvent } from "../../src/lib/agentfirststack";

interface LeadEnv {
	DESKCOMM_LEAD_WEBHOOK_URL?: string;
	DESKCOMM_LEAD_WEBHOOK_SECRET?: string;
	AGENTFIRSTSTACK_API_KEY?: string;
}

interface LeadContext {
	request: Request;
	env: LeadEnv;
	waitUntil?: (promise: Promise<unknown>) => void;
}

const LIMIT = 8192;

const reply = (status: number, ok = false) => Response.json(
	{ ok, status: ok ? "completed" : "error" },
	{ status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" } },
);

/** Limita também corpos chunked sem confiar em Content-Length. */
async function readJson(request: Pick<Request, "body" | "headers">): Promise<unknown> {
	if (Number(request.headers.get("content-length")) > LIMIT) throw new Error("body_limit");
	const reader = request.body?.getReader();
	if (!reader) return null;
	const chunks: Uint8Array[] = [];
	let size = 0;
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		size += value.byteLength;
		if (size > LIMIT) { await reader.cancel(); throw new Error("body_limit"); }
		chunks.push(value);
	}
	const bytes = new Uint8Array(size);
	let offset = 0;
	for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
	return JSON.parse(new TextDecoder().decode(bytes));
}

/** Assinatura que a fonte do Deskcomm espera: HMAC-SHA256 em hex do corpo cru. */
async function deskcommSignature(body: string, secret: string): Promise<string> {
	const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
	const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
	return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export const onRequest = async ({ request, env, waitUntil }: LeadContext): Promise<Response> => {
	if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } });
	const origin = new URL(request.url).origin;
	if (request.headers.get("origin") !== origin || request.headers.get("X-Whatsapp-Lead") !== "1") return reply(403);
	if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return reply(415);
	if (!env.DESKCOMM_LEAD_WEBHOOK_URL || !env.DESKCOMM_LEAD_WEBHOOK_SECRET || env.DESKCOMM_LEAD_WEBHOOK_SECRET.length < 32) return reply(503);

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 8_000);
	try {
		let data: unknown;
		try { data = await readJson(request); }
		catch (error) { return reply(error instanceof Error && error.message === "body_limit" ? 413 : 400); }
		if (!data || typeof data !== "object" || Array.isArray(data)) return reply(422);
		const body = data as Record<string, unknown>;
		if (typeof body.nome !== "string" || typeof body.email !== "string" || typeof body.whatsapp !== "string" || typeof body.posicao !== "string" || typeof body.origem !== "string") return reply(422);
		if (body.origem.length > 500 || /[\u0000-\u001f\u007f]/.test(body.origem)) return reply(422);
		const input = { nome: body.nome, email: body.email, whatsapp: body.whatsapp, posicao: validateLeadPosicao(body.posicao) };
		if (leadValidationError(input)) return reply(422);

		const webhook = new URL(env.DESKCOMM_LEAD_WEBHOOK_URL);
		if (webhook.protocol !== "https:" || webhook.username || webhook.password) return reply(503);
		const payload = JSON.stringify(buildLeadPayload(input, body.origem));
		const response = await fetch(webhook.href, {
			method: "POST",
			headers: { "Content-Type": "application/json", "x-deskcomm-signature": await deskcommSignature(payload, env.DESKCOMM_LEAD_WEBHOOK_SECRET) },
			body: payload,
			redirect: "manual",
			signal: controller.signal,
		});
		if (response.status === 200) {
			// Lead registrado no Deskcomm (a página da mentoria não carrega
			// tracker por decisão explícita do layout); só a posição validada.
			sendAfsAnalyticsEvent(
				env.AGENTFIRSTSTACK_API_KEY,
				{
					name: "aa_lead_submit",
					props: {
						...(input.posicao ? { position: input.posicao } : {}),
						resultado: "registrado",
					},
				},
				waitUntil,
			);
		}
		// Nunca repassa IDs ou erros do Deskcomm ao cliente.
		return response.status === 200 ? reply(200, true) : reply(502);
	} catch {
		return reply(controller.signal.aborted ? 504 : 502);
	} finally {
		clearTimeout(timer);
	}
};
