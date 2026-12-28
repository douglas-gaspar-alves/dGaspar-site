# AgentFirstStack — douglasgaspar.com

> O que está configurado, os IDs e onde as chaves vivem. **Nunca** valores de
> chave neste arquivo. Leia e atualize a cada execução; rode o setup check
> (`GET https://agentfirststack.com/v1/setup`) antes de mexer em tracking.

## Conta e chaves

- Projeto: `douglasgaspar.com` — account `acct_we0fh6qp2wzvf9h5`
- Chave principal (full): env var **`AGENTFIRSTSTACK_API_KEY`** no `.env` local
  e como segredo de produção no Cloudflare Pages (`dgaspar-site`).
- Claim link: entregue ao responsável na conversa de instalação (link de uso
  único, 7 dias). Enquanto ninguém reclamar o projeto, e-mails de inbox,
  relatórios e alertas ficam aguardando o dono.

## Recursos criados

| Serviço | ID | Detalhe |
|---|---|---|
| Analytics | `site_1zt4nkn6a20wjcsb` | domínio `douglasgaspar.com`, fuso `America/Sao_Paulo`, moeda BRL, cookieless |
| Tags | `ctr_bmhdfcm7ksg5bnpc` | container v1 publicado; GA4 `G-739P03GM5K`, Meta `1470769825003164`, analytics |
| Replay | `rsite_y6c29vgfm0j6cc68` | vinculado ao analytics (`loads_with_analytics`), máscara estrita, `require_consent: "eea"` |
| Inbox | `inb_bw3w8jsw6avastnc` | `douglasgaspar-signups@agentfirstinbox.com`, forward **`each`** (cada e-mail na hora) |
| First-party | `edge.douglasgaspar.com` | CNAME → `fp.agentfirststack.com` (DNS-only, ativo); serve `/_a`, `/_t`, `/_r` |
| Destino de e-mail | `dst_pyj4thfr7c8henqc` | relatórios/alertas ao dono quando reclamar o projeto |
| Relatório semanal | `rpt_fenb43qdtaex3me3` | segunda-feira 08:00 (America/Sao_Paulo) ao destino acima |
| Alertas | `alr_eqxsexbxwrrdgk1g`, `alr_qawrx2z0mdf6s4rs` | queda de tráfego e sem dados (720 min) |

Env vars que o código usa (nomes apenas): `AGENTFIRSTSTACK_API_KEY` (Pages Functions).

## Mapa do site (antes da mudança)

Páginas: `/`, `/consultorias/`, `/consultorias/agente-de-ia-pessoal/`,
`/servicos/criacao-de-sites/`, `/lab/`, `/lab/aula-agente/`,
`/lab/proxima-aula/`, `/lab/upsell/` (pós-compra, **sem tracker** por regra
do layout), `/mentoria-agencia-agentica/` (**sem tracker** por regra do layout;
o lead é registrado pelo servidor), `/privacidade/`.

Ferramentas que já estavam no ar (scan do container, 28/12/2026):

- **GA4** `G-739P03GM5K` via `gtag.js` fixo no layout (propriedade
  `310294296`). Sem GTM. Zaraz desativado em 2026-11-03.
- **Meta Pixel** `1470769825003164` (HubWeb) via `fbq` fixo, só `PageView`.
- **Pepy** (compatível Umami): `pepy.link/script.js` — site padrão
  `36cf8fb9-…ab2de`; `/lab/` usa `beta.pepy.link/script.js` site
  `c65c5560-…b110`. Eventos Umami existentes: `lab_signup_open`,
  `lab_signup_submit`, `lab_signup_validation_error`, `lab_signup_complete`,
  `lab_signup_error` (LAB) e `aa_lead_open`, `aa_lead_submit`,
  `aa_whatsapp_click`, `aa_demo_step`, `aa_offer_view`, `aa_faq_open` (mentoria).
- **Pepy recorder** (`pepy.link/recorder.js`): gravação de sessões onde
  `recordSessions` está ligado (desligado em `/lab/`, `/lab/upsell/` e mentoria).
- **Cloudflare**: Pages Functions com métricas de bots (`functions/_middleware.ts`
  → Workers Analytics Engine `dgaspar_bots`, leitura em `/metricas`).

Sem Plausible, DataFast, PostHog, Clarity ou Hotjar no código.

## O que foi trazido de cada ferramenta

- **GA4**: mesmo ID `G-739P03GM5K` agora disparado pelo container de tags
  (`sign_up`, `generate_lead`, `begin_checkout` como eventos padrão). O snippet
  `gtag.js` fixo saiu do layout para não contar duas vezes — a propriedade GA4
  continua recebendo tudo. Histórico diário: importação pendente de exportação
  (ver "Esperando o dono").
- **Meta**: mesmo pixel `1470769825003164` agora pelo container (`Lead`,
  `CompleteRegistration`, `InitiateCheckout`). Snippet `fbq` fixo removido pelo
  mesmo motivo; o dataset continua recebendo. Token da Conversions API: pendente.
- **Pepy**: **não foi tocado** — script e recorder continuam instalados
  coletando, para comparar com o AgentFirstStack (`imports/compare`) quando a
  importação do histórico entrar. Gravações antigas não migram (só o replay
  novo grava a partir de agora).
- **Bots Cloudflare**: medição existente mantida; o middleware agora também
  reporta crawlers ao AgentFirstStack (`POST /crawls`, somente User-Agents do
  prefilter oficial).

## Eventos, conversões e metas

Container de tags (gatilhos por seletor; nenhum valor de formulário vai para o
analytics — o e-mail de lead vai só como dado de usuário com hash SHA-256 para
as plataformas):

| Evento (tags → analytics) | Gatilho | GA4 | Meta | Meta no analytics |
|---|---|---|---|---|
| `booking_submit` | submit de `form[data-booking-form]` | `generate_lead` | `Lead` | goal |
| `lab_signup_submit` | submit de `form[data-lab-signup-form]` | `sign_up` | `CompleteRegistration` | goal |
| `checkout_begin` | clique em link `pay.cakto.com.br` | `begin_checkout` | `InitiateCheckout` | goal |
| `whatsapp_click` | clique em `a[href^='https://wa.me/']` | — | — | goal |
| `email_click` | clique em `a[href^='mailto:']` | — | — | goal |
| `booking_open_click` | clique em `[data-booking-open]` | — | — | goal |
| `lab_signup_open` | clique em `[data-lab-signup-open]` | — | — | goal |
| `lab_checkout_open` | clique em `[data-lab-checkout-open]` | — | — | goal |

Servidor (Pages Functions, chave em `AGENTFIRSTSTACK_API_KEY`, `visit: false`,
só valores controlados):

| Evento | Quando | Meta no analytics |
|---|---|---|
| `lab_signup_complete` | `POST /api/lab/signup` confirma no webhook do FluentCommunity | goal |
| `aa_lead_submit` | `POST /api/whatsapp-lead` volta 200 do Deskcomm (props: `position`, `resultado=registrado`) | goal |

Automáticos do tracker: pageview, `outbound_click`, `file_download`, scroll
depth e Core Web Vitals. Replay encaminha sinais (rage/dead/error clicks,
erros de JS) ao analytics.

Consentimento: banner do container para Europa/Reino Unido/Suíça
(`privacy_url` → `/privacidade/`, texto pt-BR, botão de reabertura), Consent
Mode v2; fora dessas regiões as tags de anúncio disparam normalmente, como
antes. Analytics é cookieless; replay só grava EEA após consentimento.

Pagamentos: o LAB cobra pela **Cakto** (checkout externo, mensal/anual) — o
site não conhece a venda. `checkout_begin` mede a intenção; a venda em si só
entra como receita se um webhook da Cakto (ou outro provedor) for ligado depois
(`POST /v1/sites/:id/payments`).

## Código

- `src/components/AgentFirstStack.astro` — snippets first-party (`_t` antes de `_a`).
- `src/layouts/SiteLayout.astro` — renderiza o componente quando `analytics`
  (padrão ligado); Pepy/recorder inalterados.
- `src/lib/agentfirststack.ts` — IDs públicos + envio de eventos de servidor.
- `functions/api/lab/signup.ts`, `functions/api/whatsapp-lead.ts` — eventos de servidor.
- `functions/_middleware.ts` — crawlers ao AgentFirstStack (fire-and-forget).
- Removidos: `src/components/GoogleAnalytics.astro`,
  `src/components/MetaPixel.astro`, `src/lib/analytics.ts` (IDs agora vivem no
  container de tags) e o teste antigo, substituído em `src/scripts/analytics.test.ts`.

## Esperando o dono

1. **Reclamar o projeto** pelo claim link (entregue na conversa) — libera
   encaminhamento do inbox, relatório semanal e alertas por e-mail.
2. **GA4**: `api_secret` em Admin > Data streams > Measurement Protocol API
   secrets > Create. Sem ele, visitante com bloqueador não chega ao GA4 pelo servidor.
3. **Meta**: `access_token` em Events Manager > dataset > Settings >
   Conversions API > Generate access token (e `test_event_code` na aba Test
   events, para o teste de servidor da Meta). Sem ele, só o pixel de navegador.
4. **Histórico GA4/Pepy**: exportar os relatórios diários (GA4: relatório com a
   dimensão Data, baixar CSV; Pepy: exportação/estatísticas do site) ou reabrir
   o navegador para exportarmos — a tentativa de 28/12/2026 encontrou o
   navegador real desconectado. Sem isso, o `imports/compare` fica sem base.
5. **Chave reserva**: criar outra chave na dashboard após reclamar e guardá-la
   no gerenciador de senhas (não a criamos sem destino seguro para o valor).
6. **Cakto** (opcional): se quiser receita no analytics, ligar o webhook da
   Cakto para `POST /v1/sites/:id/payments` com o segredo da conta.
7. Remover Pepy/recorder e os destinos antigos **só depois** que o dono aprovar
   e o `imports/compare` disser que os números batem.

## Testes

- Build + `astro check` + `src/scripts/analytics.test.ts`: ver a conversa de
  instalação (atualizado ao final da execução).
