// AgentFirstStack (douglasgaspar.com) — IDs públicos do projeto.
// A chave (AGENTFIRSTSTACK_API_KEY) fica só no .env local e nos segredos do
// Cloudflare Pages; nunca no código nem no HTML. Ver AGENTFIRSTSTACK.md.

export const AFS_ANALYTICS_SITE_ID = "site_1zt4nkn6a20wjcsb";
export const AFS_CONTAINER_ID = "ctr_bmhdfcm7ksg5bnpc";
export const AFS_EDGE_HOST = "edge.douglasgaspar.com";

interface AfsServerEvent {
	name: string;
	props?: Record<string, string>;
	visit?: boolean;
}

/** Envia um evento de servidor ao analytics; nunca lança nem bloqueia o fluxo. */
export function sendAfsAnalyticsEvent(
	apiKey: string | undefined,
	event: AfsServerEvent,
	waitUntil?: (promise: Promise<unknown>) => void,
): void {
	if (!apiKey) return;
	const promise = fetch(
		`https://analytics.agentfirststack.com/v1/sites/${AFS_ANALYTICS_SITE_ID}/events`,
		{
			method: "POST",
			headers: {
				Authorization: `Bearer ${apiKey}`,
				"content-type": "application/json",
			},
			body: JSON.stringify({
				events: [{ visit: false, ...event }],
			}),
			signal: AbortSignal.timeout(3000),
		},
	).catch(() => undefined);
	if (waitUntil) waitUntil(promise);
}
