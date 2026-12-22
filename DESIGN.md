# Guia de design — dGaspar (regra para criar e alterar páginas)

> **Status: regra permanente deste projeto.** Toda página, componente ou seção
> nova ou alterada em `site/` segue este guia. Antes de desenhar qualquer tela,
> leia este arquivo, `src/styles/global.css` e a página existente mais próxima
> do tema. Em caso de conflito entre este guia e `BRAND.md` (na raiz do
> projeto pai), **o código implementado vence** — registre a divergência na
> seção final em vez de inventar um terceiro caminho.

## 1. Fonte da verdade (nesta ordem)

1. `src/styles/global.css` — tokens globais e padrões compartilhados.
2. `src/styles/fonts/fonts.css` — tipografia.
3. CSS da família da página (`src/styles/<familia>.css`) — tokens e regras locais.
4. Componente existente mais próximo (`src/components/…`) — reutilizar antes de criar.
5. `BRAND.md` (projeto pai) — voz, logo e princípios; não substitui os itens acima.

## 2. Tokens globais (`:root` em `global.css`)

Nunca escreva cor, fonte ou medida de layout "no olho" fora destes tokens
(exceção: o CSS da própria família, seção 9).

| Token | Valor | Uso |
|---|---|---|
| `--blue` | `#1251c7` | Ações, links, destaques sobre fundo claro |
| `--blue-deep` | `#103f9d` | Hover do azul |
| `--ink` | `#122039` | Texto principal, superfícies escuras, CTA final |
| `--muted` | `#52617a` | Texto secundário |
| `--paper` | `#f5f8ff` | Fundo claro padrão |
| `--line` | `#dce5f3` | Bordas e divisores sobre claro |
| `--lime` | `#d9ff62` | Acento sobre superfícies escuras/azuis e ênfase (`em`) |
| `--gutter` | `clamp(22px,6vw,90px)` | Margem lateral; vira `22px` até 640px |
| `--max` | `1320px` | Largura máxima do conteúdo (`.wrap`) |
| `--header-h` | `78px` | Altura do cabeçalho |
| `--font-display` / `--font-body` | Inter variável | Títulos / texto |
| `--font-mono` | Mono do sistema | Índices, eyebrows numéricos, legendas técnicas |

## 3. Tipografia

- **Uma fonte só:** Inter variável self-hosted (`100–900`, `font-display: swap`).
  Não carregue fonte externa nem outra família. `--font-display` e `--font-body`
  são a mesma Inter com papéis diferentes.
- **Títulos (h1/h2):** `--font-display`, peso 550–700, `letter-spacing` bem
  negativo (`-.045em` a `-.07em`), `line-height` 1.0–1.06, escala fluida:
  h1 hero `clamp(52px,7vw,108px)`; h2 de seção `clamp(42px,6vw,76px)`.
- **Ênfase em título:** um trecho em `<em>` sem itálico. Sobre claro: azul.
  Sobre escuro/azul: `--lime`. Só um trecho por título.
- **Eyebrow:** 11px, peso 750, `letter-spacing:.14em`, uppercase, cor `--blue`
  (ou `--lime` sobre escuro). Sempre acima do h2, nunca como título solto.
- **Índice de seção:** mono 10–12px (`.section-index`, `.path-number`), ex. `01`.
- **Corpo:** 15–17px (`lead` até 22px), `line-height` 1.55–1.75, largura de
  leitura ≤ 65ch (`max-width` em `p`), `text-wrap:pretty`; títulos com `balance`.
- Corpo base 16px/1.6 em `body`; nunca abaixo de 12px em texto corrido.

## 4. Cor e luminância por tipo de página

- **Padrão claro** (home institucional, consultorias, serviços): fundo
  `--paper`, texto `--ink`, secundário `--muted`, bordas `--line`. Seções
  alternam claro → azul (`#1952c6`) → claro → escuro (`--ink`) para ritmar a
  leitura; o fechamento é sempre seção escura de CTA + rodapé claro `#edf2fa`.
- **Famílias escuras** (LAB, aula, próxima aula): escopo próprio com tokens
  prefixados (`--lab-*`, `--aula-*`, `--next-*`) sobre o fundo escuro da
  família. Dentro da família, siga os tokens dela — não misture com os globais
  claros.
- `--lime` é acento, não fundo de seção inteira nem cor de texto longo.
  Texto pequeno nunca em `--lime` sobre branco, nem azul vivo sobre branco sem
  passagem no contraste (mínimo 4.5:1 texto normal, 3:1 texto grande).

## 5. Layout e espaçamento

- Conteúdo sempre dentro de `.wrap` (`--max` menos 2× `--gutter`) ou do
  equivalente da família (`.lab-wrap`, `.aa` com `--max:1200px`).
- Ritmo vertical de seção: `padding-block: clamp(78px,11vw,148px)`. Variações
  existentes ficam entre ~76px e 160px — não crie ritmos novos fora dessa faixa.
- Grade editorial: listas numeradas com divisores (`border-top/bottom` em
  `--line`), colunas de 2 (texto + visual) virando 1 no mobile. Nada de card
  flutuando sem alinhamento ao `.wrap`.
- **Breakpoints únicos: 900px e 640px** (mais `prefers-reduced-motion`).
  Não invente breakpoints intermediários.
- Raio: botões e CTAs pill (`999px`); cards e painéis 8px (faixa 5–16px já
  usada não se expande sem motivo registrado). Sombras suaves e azuis
  (`rgba(X,32,61,.15)`), nunca sombras neutras pesadas.

## 6. Componentes — reutilizar, não reinventar

Ordem de tentativa antes de criar classe/componente novo:

1. **Globais:** `.wrap`, `.button` (+`.button-primary`, `.button-dark`,
   `.button-light`, `.button-small`), `.eyebrow`, `.section`, `.text-link`,
   `.site-header`/menu, `.site-footer`, `.skip-link`.
   Botão: pill, mín. 52px (43px no small), peso 700, hover sobe 2px
   (`translateY(-2px)`) — nunca escala, nunca troca de forma.
2. **Da família:** componentes em `src/components/` nomeados pela família
   (`Home*`, `Consulting*`, `Lab*`, `Mentoria*`, `AulaAgente*`, `Service*`,
   `NextClass*`) e classes do CSS dela.
3. **Só então** crie componente novo, na mesma convenção de nome, e token novo
   **sempre com prefixo da família** (`--<familia>-<papel>`).

- Uma seção = um componente `.astro` em `src/components/`; a página só compõe.
- Rodapé e cabeçalho por família seguem o padrão das existentes
  (`*Header.astro`/`*Footer.astro` + `SiteLayout` com slots `header`/`footer`).
- Interações por família ficam no CSS/JS dela (`src/scripts/<familia>/`);
  biblioteca de animação já presente: GSAP. Não adicionar lib nova de UI.

## 7. Anatomia de uma página nova

1. `SiteLayout` com `title`, `description` e `canonical` (URL absoluta) —
   ele cuida de OG, schema, analytics e skip-link. Nunca monte `<head>` à mão.
2. Slots `header` e `footer` com os componentes da família.
3. Hero em tela cheia (`100svh`) quando a família tiver hero; senão, primeira
   seção com eyebrow + h1 no padrão da seção 3.
4. Sequência: hero → seções de conteúdo alternando superfícies (seção 4) →
   seção escura de CTA → rodapé. Um único `h1`; `h2` por seção; hierarquia sem
   pular níveis.
5. CSS próprio em `src/styles/<familia>.css`, importado pela página, com classe
   raiz que escopa tudo (ex.: `.lab-page`, `.aa`). Nada de estilo global novo
   para uma página só — o que é de uma página só morre no CSS dela; o que se
   repetir em duas famílias sobe para `global.css` como token/classe.
6. Imagens em `public/images/`, `.webp`, nome kebab-case (`<tema>-hero.webp`,
   `<tema>-hero-mobile.webp` para mobile), `alt` que descreve a função.
   Retrato: foto real de Douglas, nunca sintético (ver `BRAND.md`).

## 8. Movimento e acessibilidade (inegociáveis)

- Transições curtas (`.18s–.35s`), hover por `translateY` pequeno e mudança de
  cor; nada de brilho contínuo nem animação que segure a leitura. Toda página
  herda o bloco `prefers-reduced-motion` de `global.css` — não o remova e
  não crie animação sem respeitá-lo.
- Foco visível sempre: `outline` 3px sólido com offset 4–5px, na cor de acento
  do contexto (laranja `#ff6b45` no global, `--blue` no claro, ciano no LAB).
- Significado nunca só por cor; controles com rótulo; contraste da seção 4.

## 9. Escopo por família (tokens locais — não vazar)

Cada família pode redefinir **dentro da sua classe raiz** apenas: cores e
linhas próprias prefixadas, e `--gutter`/`--max`/`--space` locais quando o
desenho exigir (precedente: `.aa` em `mentoria-aa.css`). Redefinir `--blue`,
`--ink`, `--paper` etc. fora do escopo, ou reusar token de outra família, é
erro de coesão.

## 10. Voz aplicada ao desenho

Texto visível segue `BRAND.md`: primeira pessoa ("eu ajudo"), palavra comum
antes de jargão, sem urgência artificial nem promessa de resultado. CTA de
consultoria: “Converse comigo sobre seu caso.”; de serviço: “Peça uma
proposta para a execução.” Não desenhe seção de prova, número ou depoimento
sem fonte confirmada.

## 11. Checklist antes de entregar

- [ ] Li este guia, `global.css` e a página mais próxima; reutilizei classes
      e componentes antes de criar novos.
- [ ] Só tokens existentes ou prefixados da família; nenhum hex solto fora
      dos tokens (exceções já existentes em `global.css` não são modelo).
- [ ] Inter em tudo; escala, eyebrow, `em` e índices nos padrões da seção 3.
- [ ] Só breakpoints 900/640; `padding-block` no ritmo da seção 5; raio e
      sombra dentro da faixa existente.
- [ ] `SiteLayout` com canonical absoluta; um `h1`; header/footer da família.
- [ ] Foco visível, contraste e `prefers-reduced-motion` conferidos.
- [ ] `npm run build` (ou `astro check`) passa; conferi desktop e ~375px.

## 12. Divergências conhecidas código × `BRAND.md` (não resolver em silêncio)

- **Tipografia:** o manual indica Space Grotesk nos títulos; o site usa Inter
  em tudo. Vale o código até Douglas decidir o contrário.
- **Azuis:** manual — `#0946B9`/`#0D65FF` (do logo); site — `--blue:#1251c7`.
  Vale o token do site.
- **`--lime` (#d9ff62)** é o acento de facto do site e não consta no manual.
  Vale o token; formalizar no manual é pendência do responsável pela marca.
- **`global.css` concentra home + consultorias** além dos padrões globais:
  ao tocar nessas seções, não espalhe mais regras nela — família nova ganha
  CSS próprio (seção 7.5).

_Atualizar este guia quando um token, padrão ou família mudar no código.
Guia criado a partir do sistema implementado em 22/12/2026._
