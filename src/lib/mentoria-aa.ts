import { whatsappLink } from "./contact-links";

export const oferta = {
  nome: "Mentoria AA | Agência Agentica",
  mentor: "Douglas Gaspar",
  valorIntegral: 4000,
  investimento: 3299,
  encontros: 5,
  revisaoDias: 30,
  systemMeses: 3,
  labAnos: 1,
  botao: "Quero conversar sobre a mentoria",
};

export const nomeCurto = oferta.nome.split(" | ")[0];
export const titulo = `${oferta.nome} com ${oferta.mentor}`;
const reais = (valor: number) => valor
  .toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
  .replace(/\s/g, " ");
export const preco = reais(oferta.investimento);
export const precoIntegral = reais(oferta.valorIntegral);
export const desconto = reais(oferta.valorIntegral - oferta.investimento);

export const porExtenso = (n: number) => ["zero", "um", "dois", "três", "quatro", "cinco"][n] ?? String(n);
export const encontros = porExtenso(oferta.encontros);
export const ultimo = oferta.encontros === 5 ? "quinto" : `${oferta.encontros}º`;
export const prazo = `${oferta.revisaoDias} dias`;
export const system = `${oferta.systemMeses} meses de acesso garantido ao A.C.R.E. System`;
export const lab = `${oferta.labAnos} ano de acesso ao LAB dGaspar`;

export const bonus = [
  {
    titulo: `Encontro de revisão após ${prazo}`,
    texto: `${oferta.revisaoDias === 30 ? "Trinta dias" : prazo} depois do ${ultimo} encontro, revisamos o que funcionou, o que precisou de correção e o que ficou pendente. Decidimos juntos o que manter e o que ajustar.`,
  },
  {
    titulo: system,
    texto:
      "Use o sistema para organizar o plano de marketing, preparar a primeira campanha e rever as decisões à medida que reunir dados.",
  },
  {
    titulo: lab,
    texto: "Acesse a comunidade do Douglas para continuar estudando IA e automação enquanto aplica o que aprendeu.",
  },
];
export const resumo = `${oferta.encontros} encontros + ${bonus.length} bônus`;
export const descricao = `Organize o atendimento, crie um agente de IA e planeje sua campanha com ${oferta.mentor}. Conheça os ${oferta.encontros} encontros, os ${bonus.length} bônus e o investimento de ${preco}.`;

export const tarefa = "A tarefa que mais se repete no meu marketing é…";
export const mensagem = `Olá, Douglas! Quero conversar sobre a ${nomeCurto} de ${preco}. ${tarefa}`;
const telefone = new URL(whatsappLink).pathname.replace(/\D/g, "");
export const whatsapp = `https://wa.me/${telefone}?text=${encodeURIComponent(mensagem)}`;
