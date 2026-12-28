// Medição de crawlers na borda do Cloudflare Pages.
//
// O GA4 do navegador (`src/components/GoogleAnalytics.astro`) só conta humanos:
// GPTBot, ClaudeBot, PerplexityBot e os demais nunca executam JavaScript. Este
// middleware existe para eles.
//
// Fluxo: a requisição passa normalmente (`context.next()`), e apenas quando a
// resposta é um documento HTML 200 acessado por um User-Agent conhecido de
// crawler um ponto de dados é gravado no Workers Analytics Engine, no dataset
// `dgaspar_bots`. A leitura acontece em `/metricas`.
//
// Sem o binding `BOT_METRICS` o middleware é inerte: não grava nada, não altera
// a resposta, e não precisa de configuração local para `npm run dev`.

import { botIndex, buildBotDataPoint, classifyBot } from "../src/lib/bots";

/** Formato mínimo do binding de Analytics Engine. */
interface AnalyticsEngineDataset {
	writeDataPoint(event: { indexes?: string[]; blobs?: string[]; doubles?: number[] }): void;
}

interface BotMetricsEnv {
	/** Binding declarado em `wrangler.jsonc`. */
	BOT_METRICS?: AnalyticsEngineDataset;
	/** Chave do AgentFirstStack (segredo do Pages) para reportar crawlers. */
	AGENTFIRSTSTACK_API_KEY?: string;
}

interface PagesContext {
	request: Request;
	env: BotMetricsEnv;
	next: () => Promise<Response>;
	waitUntil?: (promise: Promise<unknown>) => void;
}

const AFS_SITE_ID = "site_1zt4nkn6a20wjcsb";

// Prefilter do AgentFirstStack (GET /v1/crawlers): só estes User-Agents saem
// do servidor; tráfego humano nunca é reportado como crawler.
const AFS_BOT_PREFILTER =
	/gptbot|oai-searchbot|chatgpt-user|claudebot|claude-searchbot|claude-user|anthropic-ai|perplexitybot|perplexity-user|google-cloudvertexbot|googleother|googlebot|google-inspectiontool|meta-externalagent|meta-externalfetcher|facebookbot|facebookexternalhit|applebot-extended|applebot|amazonbot|bytespider|ccbot|mistralai-user|duckassistbot|cohere-ai|cohere-training-data-crawler|youbot|ai2bot|diffbot|petalbot|pangubot|timpibot|imagesiftbot|omgili|kangaroo bot|bingbot|duckduckbot|yandexbot|baiduspider|seznambot|qwantbot|ahrefsbot|semrushbot|mj12bot|dotbot|screaming frog|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp\/|bot\b|bot\/|crawl|spider/i;

export const onRequest = async (context: PagesContext): Promise<Response> => {
	const response = await context.next();

	// AgentFirstStack: reporta crawlers/IA sem esperar a resposta (fire-and-forget).
	try {
		const afsKey = context.env?.AGENTFIRSTSTACK_API_KEY;
		const userAgent = context.request.headers.get("user-agent") || "";
		if (afsKey && AFS_BOT_PREFILTER.test(userAgent)) {
			const promise = fetch(`https://analytics.agentfirststack.com/v1/sites/${AFS_SITE_ID}/crawls`, {
				method: "POST",
				headers: { Authorization: `Bearer ${afsKey}`, "content-type": "application/json" },
				body: JSON.stringify({
					user_agent: userAgent,
					path: new URL(context.request.url).pathname,
					status: response.status,
				}),
				signal: AbortSignal.timeout(3000),
			}).catch(() => undefined);
			if (context.waitUntil) context.waitUntil(promise);
		}
	} catch {
		// Medição de crawler nunca pode alterar a resposta entregue ao visitante.
	}

	try {
		const dataset = context.env?.BOT_METRICS;
		if (!dataset) return response;

		// Só documentos navegáveis: um crawler que baixa CSS e imagens geraria
		// dezenas de pontos por página visitada.
		if (context.request.method !== "GET") return response;
		if (response.status !== 200) return response;
		const contentType = response.headers.get("content-type") ?? "";
		if (!contentType.includes("text/html")) return response;

		const url = new URL(context.request.url);
		if (url.pathname.startsWith("/cdn-cgi/")) return response;

		const userAgent = context.request.headers.get("user-agent");
		const match = classifyBot(userAgent);
		if (!match) return response;

		dataset.writeDataPoint(
			buildBotDataPoint({
				match,
				url,
				referrer: context.request.headers.get("referer"),
				country: context.request.headers.get("cf-ipcountry"),
				userAgent,
			}),
		);
	} catch {
		// Medição de bot nunca pode alterar a resposta entregue ao visitante.
	}

	return response;
};

/** Exportado para o teste conferir o índice usado no dataset. */
export { botIndex };
