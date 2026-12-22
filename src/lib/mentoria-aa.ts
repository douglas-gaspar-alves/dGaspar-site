import { whatsappLink } from "./contact-links";

export const oferta = {
  nome: "Mentoria Agência Agêntica",
  mentor: "Douglas Gaspar",
  valorIntegral: 4000,
  investimento: 3299,
  encontros: 5,
  revisaoDias: 30,
  systemMeses: 3,
  labAnos: 1,
  botao: "Falar com Douglas no WhatsApp",
};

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
export const system = `${oferta.systemMeses} meses de acesso ao A.C.R.E. System`;
export const lab = `${oferta.labAnos} ano de acesso ao LAB dGaspar`;

export const bonus = [
  {
    titulo: "Um encontro extra de revisão",
    texto: `Voltamos a conversar ${prazo} depois do ${ultimo} encontro. Traga o que você conseguiu aplicar do plano e os pontos que ainda precisam de ajuste.`,
  },
  {
    titulo: system,
    texto:
      "Use o sistema para detalhar o primeiro mês do plano e acompanhar o que aconteceu depois da campanha.",
  },
  {
    titulo: lab,
    texto: "Continue estudando IA e automação na minha comunidade enquanto testa o que montamos juntos.",
  },
];
export const resumo = `${oferta.encontros} encontros + ${bonus.length} bônus`;
export const descricao = `Em ${oferta.encontros} encontros com ${oferta.mentor}, conecte atendimento, fluxos de trabalho e marketing. Prepare o plano anual e a primeira campanha do cliente.`;

export const mensagem = `Olá, Douglas! Vi a ${oferta.nome} por ${preco}. Podemos conversar sobre como aplicar a IA no meu negócio?`;
const telefone = new URL(whatsappLink).pathname.replace(/\D/g, "");
export const whatsapp = `https://wa.me/${telefone}?text=${encodeURIComponent(mensagem)}`;
