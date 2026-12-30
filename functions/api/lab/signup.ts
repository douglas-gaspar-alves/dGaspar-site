import { isSignupComplete, SIGNUP_SUCCESS_URL } from "../../../src/lib/lab-signup";

interface SignupContext {
	request: Request;
	env: { FLUENT_COMMUNITY_WEBHOOK?: string };
}

const LIMIT = 8192;
const reply = (status: number) => Response.json(
	{ ok: false, status: "error" },
	{ status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" } },
);

export const onRequest = async ({ request, env }: SignupContext): Promise<Response> => {
	if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } });
	const origin = new URL(request.url).origin;
	if (request.headers.get("origin") !== origin) return reply(403);
	if (!request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data")) return reply(415);
	if (Number(request.headers.get("content-length")) > LIMIT) return reply(413);

	try {
		const incoming = await request.formData();
		const email = String(incoming.get("email") ?? "").trim().toLowerCase();
		const firstName = String(incoming.get("first_name") ?? "").trim().slice(0, 100);
		const lastName = String(incoming.get("last_name") ?? "").trim().slice(0, 150);
		if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply(422);

		const webhook = env.FLUENT_COMMUNITY_WEBHOOK;
		if (!webhook) return reply(503);
		const outgoing = new FormData();
		outgoing.set("email", email);
		if (firstName) outgoing.set("first_name", firstName);
		if (lastName) outgoing.set("last_name", lastName);

		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 20_000);
		try {
			const response = await fetch(webhook, {
				method: "POST",
				body: outgoing,
				redirect: "manual",
				signal: controller.signal,
			});
			if (response.status !== 200) return reply(502);
			const result: unknown = await response.json().catch(() => null);
			if (!isSignupComplete(result)) return reply(502);
		} finally {
			clearTimeout(timer);
		}

		return new Response(null, {
			status: 303,
			headers: {
				Location: SIGNUP_SUCCESS_URL,
				"Cache-Control": "no-store",
				"Referrer-Policy": "no-referrer",
			},
		});
	} catch {
		return reply(502);
	}
};
