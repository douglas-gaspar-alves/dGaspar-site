---
schemaVersion: "1.0.0"
id: "0008"
slug: whatsapp-lead-popup
title: Popup de captura antes do WhatsApp na Mentoria Agência Agêntica
summary: CTAs de WhatsApp da página /mentoria-agencia-agentica/ abrem um formulário (nome, e-mail, WhatsApp); o lead entra assinado no funil Mentoria Agência Agentica do Deskcomm e a conversa abre no WhatsApp com mensagem personalizada — com fail-open se o registro falhar.
status: in-progress
createdAt: "2026-12-22T18:00:00Z"
updatedAt: "2026-12-22T18:00:00Z"
primarySkill: astrofy-forms
reviewSkills:
  - astrofy-accessibility
  - astrofy-security
relatedFiles:
  - src/components/mentoria/MentoriaLeadDialog.astro
  - src/components/mentoria/MentoriaCTA.astro
  - src/scripts/mentoria-lead-dialog.ts
  - src/lib/whatsapp-lead.ts
  - functions/api/whatsapp-lead.ts
  - src/styles/mentoria-aa.css
  - src/pages/mentoria-agencia-agentica/index.astro
  - src/pages/privacidade.astro
page: mentoria-agencia-agentica
task: whatsapp-lead-popup
source: Pedido do responsável em 22/12/2026 (popup + Deskcomm + agente), escopo confirmado só para /mentoria-agencia-agentica/, fail-open e mensagem com nome+origem.
dependsOn: []
---

## Descrição

Os cinco CTAs da página (hero, demo, frase, oferta, final) passam a abrir um `<dialog>` com nome, e-mail e WhatsApp. O envio vai à ponte same-origin `POST /api/whatsapp-lead` (Pages Function), que assina o corpo com HMAC-SHA256 e posta na fonte de webhook do Deskcomm apontada para o funil **Mentoria Agência Agentica** (`2d19ace0-b06a-4284-b5bc-84710cf1c9b7`), etapa **Novo**. A conversa no WhatsApp abre em seguida com mensagem personalizada ("Olá, sou {nome}…"); se a ponte falhar ou demorar, abre mesmo assim (fail-open). Sem JavaScript, o `href` wa.me original continua valendo.

No Deskcomm: fonte "Site dGaspar — popup WhatsApp Mentoria (assinado)" ativa com segredo; Gasparzinho publicado na v2 com instruções da oferta (fatos do site, qualificação leve, busca de contato antes de duplicar card, limites sem inventar preço/condições) e mensagens divididas em 600 caracteres. Canal WAHA `WORKING`, agente não pausado.

## Checklist

- [x] Lib do popup (validação, payload do Deskcomm, URL personalizada) reusando a normalização de telefone do LAB `#astrofy-forms` {#w1}
- [x] Dialog acessível no padrão BookingDialog/LabSignupModal: labels, foco preso do `<dialog>` nativo, Esc, máscara de telefone, erro com `role="alert"` e `aria-invalid`, escopo `.aa` e `prefers-reduced-motion` `#astrofy-accessibility` {#w2}
- [x] Ponte `functions/api/whatsapp-lead.ts`: origem, header próprio, limite de corpo, segredo só no servidor, HMAC `x-deskcomm-signature`, timeout de 8s, resposta sem IDs `#astrofy-security` {#w3}
- [x] Fonte de webhook no Deskcomm (funil + etapa Novo) criada pelo MCP e provada com POST real assinado: contato + lead na etapa Novo, `assinatura_valida: true` nos eventos `#astrofy-forms` {#w4}
- [x] Ponte provada de ponta a ponta (perna real criou lead no funil; leads de teste fechados como perdidos e contatos renomeados para "Teste interno (remover)") `#astrofy-forms` {#w5}
- [x] Agente Gasparzinho: rascunho v2 salvo, testado (preview falha pré-existente também na v1) e publicado após checagens do Deskcomm `#astrofy-forms` {#w6}
- [x] Segredos `DESKCOMM_LEAD_WEBHOOK_URL`/`DESKCOMM_LEAD_WEBHOOK_SECRET` gravados no Pages (produção); nenhum segredo no código `#astrofy-security` {#w7}
- [x] Seção na Política de Privacidade descrevendo a coleta `#astrofy-forms` {#w8}
- [x] `npm run build` e `astro check` limpos; testes da mentoria e da ponte LAB passam (falhas restantes da suíte são de WIP pré-existente alheio à tarefa) `#astrofy-forms` {#w9}
- [ ] Publicar o site (deploy) e conferir o popup em tela desktop e ~375px — pendente: a árvore tinha WIP não relacionado em andamento; não publicar por cima dele sem o responsável fechar essas alterações. Segredos já estão no Pages: o próximo deploy leva popup + ponte juntos. `#astrofy-forms` {#w10}

## Notas

- Escopo confirmado pelo responsável: só `/mentoria-agencia-agentica/`. HomeFooter, cadastro LAB e suporte pós-compra mantêm o fluxo atual.
- A fonte de webhook não tem como ligar `reuse_open_lead_on_capture`/`update_existing_lead_on_capture` pelo MCP (só pela UI do Deskcomm): reenvio do mesmo contato cria um novo card. Ligar na UI evita duplicidade.
- O preview do agente (`crm_test_ai_agent_version`) falha com `preview_failed` nas v1 e v2 — comportamento pré-existente (modelo/credencial/materiais no servidor), apesar de as checagens de publicação passarem. A resposta imediata depende da primeira conversa real no WhatsApp; rollback para a v1 disponível via MCP se algo sair errado.
- Sem ferramenta de exclusão de contato no MCP: os contatos de teste foram renomeados e os leads fechados; apagar as fichas pela UI, se desejado.
