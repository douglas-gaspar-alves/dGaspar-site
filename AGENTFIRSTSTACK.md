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
| Alerta Web Vitals | `alr_3q4w3zjvcjj732rz` | LCP mobile acima de 2500 ms (p75, mínimo 30 amostras, janela de 7 dias) → e-mail do dono |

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
  continua recebendo tudo. **Histórico importado** via Data API (Composio,
  leitura): totais diários (604 dias), páginas (2873 linhas), fontes (903),
  países (984) e dispositivos (779) — imports
  `imp_sg90smkd2egarspz`, `imp_696ewfe7jg358gwz`, `imp_cjg7qvwbxcr62ke7`,
  `imp_zf58xcjdycxhadsd`, `imp_3gw2tetsstv3mqtc`.
- **Meta**: mesmo pixel `1470769825003164` agora pelo container (`Lead`,
  `CompleteRegistration`, `InitiateCheckout`). Snippet `fbq` fixo removido pelo
  mesmo motivo; o dataset continua recebendo. Token da Conversions API: pendente.
- **Pepy**: **não foi tocado** — script e recorder continuam instalados
  coletando. O histórico dele ainda **não** foi importado: a API pede login
  (`401`) e o navegador real do dono estava desconectado na instalação
  (o navegador do app não tem login) — ver "Esperando o dono". Gravações
  antigas não migram (só o replay novo grava a partir de agora).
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
- `package.json` — script `build` copia os assets do adapter para `dist/`
  (o build do Pages exige esse diretório; sem isso o deploy falha).
- Removidos: `src/components/GoogleAnalytics.astro`,
  `src/components/MetaPixel.astro`, `src/lib/analytics.ts` (IDs agora vivem no
  container de tags) e o teste antigo, substituído em `src/scripts/analytics.test.ts`.

## Core Web Vitals (medido em 28/12/2026)

- O tracker já relata LCP, INP (interações >40 ms) e CLS de cada carregamento
  completo no beacon de engajamento; `verify` do site: instalado, recebendo
  eventos, domínio verificado. Nenhuma outra ferramenta de velocidade foi
  encontrada no código (sem Vercel Speed Insights, SpeedCurve ou script
  `web-vitals`); nada foi removido.
- **Dados reais dos visitantes**: ainda **0 page loads com vitals** no período
  (o tracker entrou ao vivo poucas horas antes; a visita de teste é tráfego de
  teste e sai dos relatórios). Com <30 amostras o p75 é só indicativo.
  Pelo tráfego recente no GA4 importado (~10–16 pageviews/dia nos últimos
  7–14 dias), volte a ler em **~1 semana** (início de janeiro/2027) para ter
  30+ carregamentos no geral; o recorte mobile do alerta pode levar alguns
  dias a mais. Confira com `GET /v1/sites/:id/web-vitals?breakdown=page` e
  `?breakdown=device`.
- **Alerta**: `alr_3q4w3zjvcjj732rz` — LCP mobile (p75 > 2500 ms, ≥30 amostras
  em 7 dias) para o destino de e-mail `dst_pyj4thfr7c8henqc` (entrega após o
  projeto ser reclamado). Site: `site_1zt4nkn6a20wjcsb`; env var (nome apenas):
  `AGENTFIRSTSTACK_API_KEY`.
- **Lab (28/12/2026, mobile)**: o endpoint `GET /v1/sites/:id/web-vitals/lab`
  devolveu `503 upstream_rate_limited` em todas as tentativas (cota
  compartilhada do PageSpeed Insights sem chave; o PSI direto também 429 e o
  CrUX 403 sem chave). Como substituto rotulado, Lighthouse local (Chrome do
  sistema, emulação mobile):
  - `/` — score 80; LCP 2,9 s (faixa "precisa melhorar": limite bom 2,5 s);
    CLS 0; TBT 530 ms; FCP 1,6 s. Oportunidade: dimensionar imagens
    (economia estimada ~268 KiB / 300 ms).
  - `/lab/` — score 86; LCP 1,6 s (bom); CLS 0; TBT 512 ms; FCP 1,6 s.
  - `google_field` (CrUX) e `real_visitors` (AFS): **indisponíveis** nesta
    leitura — CrUX sem chave/quota e visitantes reais ainda sem amostras.
    Repetir `web-vitals/lab` quando a cota voltar para o trio lado a lado.
- Correções propostas (**nenhuma alteração de código sem aprovação do dono**):
  1. LCP da home: redimensionar as imagens do hero/retrato para o tamanho de
     exibição (maior economia estimada do lab).
  2. TBT alto nas duas páginas (~510–530 ms): auditar o JS inicial (GSAP +
     scripts de medição) só depois que o INP real confirmar — TBT de lab é
     apenas um indicativo.
  3. CLS está zerado nas duas; nada a fazer por enquanto.

## Serviços ainda não configurados

- **Nenhum.** Tags (container `ctr_bmhdfcm7ksg5bnpc`, conversões de servidor
  para plataformas de anúncio) e Sessão Replay (`rsite_y6c29vgfm0j6cc68`,
  vinculado ao analytics) **já foram configurados na instalação completa de
  28/12/2026** — a pergunta padrão sobre ativar tags/replay foi registrada
  aqui para não ser refeita. O Comply (SOC 2) é o único serviço fora do escopo
  de site e não foi configurado.

## Esperando o dono

1. **Reclamar o projeto** pelo claim link (entregue na conversa) — libera
   encaminhamento do inbox, relatório semanal e alertas por e-mail.
2. **GA4**: `api_secret` em Admin > Data streams > Measurement Protocol API
   secrets > Create. Sem ele, visitante com bloqueador não chega ao GA4 pelo servidor.
3. **Meta**: `access_token` em Events Manager > dataset > Settings >
   Conversions API > Generate access token (e `test_event_code` na aba Test
   events, para o teste de servidor da Meta). Sem ele, só o pixel de navegador.
4. **Histórico do Pepy**: no Pepy, abrir o site `douglasgaspar.com`, escolher
   o maior período disponível e exportar as estatísticas (visitantes por dia,
   páginas, fontes, países, dispositivos) para CSV na pasta do projeto; ou
   reabrir o Chrome com a extensão browse ligada e pedir a exportação aqui.
   O GA4 já foi importado (Composio/Data API). Falta também deixar 3 dias de
   coleta paralela para o `imports/compare` do GA4 poder dizer "close".
5. **Chave reserva**: criar outra chave na dashboard após reclamar e guardá-la
   no gerenciador de senhas (não a criamos sem destino seguro para o valor).
6. **Cakto** (opcional): se quiser receita no analytics, ligar o webhook da
   Cakto para `POST /v1/sites/:id/payments` com o segredo da conta.
7. Remover Pepy/recorder e os destinos antigos **só depois** que o dono aprovar
   e o `imports/compare` disser que os números batem.

## Testes (28/12/2026)

- `astro check`: 0 erros. `src/scripts/analytics.test.ts`: 5/5.
- Suíte completa: 172 passaram, 10 falharam em arquivos não relacionados
  (`hero-scene`, `lab-obrigado` — RED já documentado na sitespec 0006 —,
  `lab-page`, `mentoria-aa`, `next-class`); nenhuma toca esta mudança.
- Deploy: push na `main` → Cloudflare Pages. O build do Pages falhava com
  `Output directory "dist" not found` (o adapter atual escreve em
  `.cloudflare/output`); o script `build` agora copia os assets para `dist/`.
- Setup test (`POST /v1/setup/test`): **passed** — 6 passed, 1 skipped
  (plataformas de anúncio sem token). E-mail de teste enviado/recebido/lido.
- Visita no navegador (`?afsa_debug=1&afsr=1`): **passed** — pageviews em
  `/`, `/consultorias/`, `/lab/`; os 7 eventos do plano chegaram
  (`booking_submit`, `lab_signup_submit`, `checkout_begin`, `whatsapp_click`,
  `booking_open_click`, `lab_signup_open`, `lab_checkout_open`); nenhum
  evento de anúncio real; sessão de replay `rs_pkps164vjtdr6rs9` gravada.
  Os submits foram disparados vazios/inválidos de propósito (sem criar conta
  no FluentCommunity nem gerar lead real). `email_click`, `lab_signup_complete`
  e `aa_lead_submit` foram contados com eventos de servidor `debug: true`
  (o clique `mailto:` nunca é clicado num navegador de teste).
- Crawlers: requisição com User-Agent GPTBot ao vivo → 1 hit `ai_training`
  em `GET /v1/sites/:id/crawlers`.
- Setup check (`GET /v1/setup`): **`ready: true`** — 30/30 (27 ok, 2 avisos
  — histórico do Pepy pendente e comparação GA4 aguardando dias paralelos —
  e o claim link aberto aguardando o dono).
