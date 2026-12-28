import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequest } from "../../functions/api/lab/signup";

const body = () => {
	const data = new FormData();
	data.set("email", " TESTE@example.com ");
	data.set("first_name", "Pessoa");
	data.set("last_name", "Teste");
	data.set("telefone", "(22) 98765-4321");
	data.set("aceite_termos", "on");
	return data;
};
const request = (data = body(), headers: Record<string, string> = {}) => new Request(
	"https://site.test/api/lab/signup",
	{ method: "POST", headers: { Origin: "https://site.test", ...headers }, body: data },
);
const run = (req = request()) => onRequest({
	request: req,
	env: { FLUENT_COMMUNITY_WEBHOOK: "https://lab.test/?fcom_action=incoming_webhook" },
});
afterEach(() => vi.unstubAllGlobals());

describe("ponte do cadastro gratuito ao FluentCommunity", () => {
	it("encaminha somente os campos aceitos e redireciona após confirmação explícita", async () => {
		const mock = vi.fn(async () => Response.json({ ok: true, status: "completed" }));
		vi.stubGlobal("fetch", mock);
		const response = await run();
		expect(response.status).toBe(303);
		expect(response.headers.get("location")).toBe("https://douglasgaspar.com/lab/upsell/");
		expect(response.headers.get("cache-control")).toBe("no-store");
		const [url, init] = mock.mock.calls[0] as unknown as [string, RequestInit];
		expect(url).toContain("fcom_action=incoming_webhook");
		expect(init.method).toBe("POST");
		expect(init.redirect).toBe("manual");
		const sent = init.body as FormData;
		expect(sent.get("email")).toBe("teste@example.com");
		expect(sent.get("first_name")).toBe("Pessoa");
		expect(sent.get("last_name")).toBe("Teste");
		expect(sent.has("user_pass")).toBe(false);
		expect(sent.has("telefone")).toBe(false);
	});

	it("recusa origem inválida, método incorreto, tipo indevido e e-mail inválido", async () => {
		const mock = vi.fn(async () => new Response("ok"));
		vi.stubGlobal("fetch", mock);
		expect((await run(request(body(), { Origin: "https://evil.test" }))).status).toBe(403);
		expect((await run(new Request("https://site.test/api/lab/signup"))).status).toBe(405);
		expect((await run(new Request("https://site.test/api/lab/signup", {
			method: "POST",
			headers: { Origin: "https://site.test", "Content-Type": "text/plain" },
			body: "email=test@example.com",
		}))).status).toBe(415);
		const invalid = body();
		invalid.set("email", "not-an-email");
		expect((await run(request(invalid))).status).toBe(422);
		expect(mock).not.toHaveBeenCalled();
	});

	it("não redireciona sem confirmação explícita, mesmo com HTTP 2xx", async () => {
		for (const upstream of [
			new Response("error", { status: 500 }),
			new Response(null, { status: 302, headers: { Location: "https://evil.test" } }),
			Response.json({ ok: true, status: "received" }),
			Response.json({ ok: true, status: "completed" }, { status: 202 }),
			new Response("OK", { status: 200 }),
		]) {
			vi.stubGlobal("fetch", async () => upstream);
			const response = await run();
			expect(response.status).toBe(502);
			expect(response.headers.get("location")).toBeNull();
		}
	});
});
