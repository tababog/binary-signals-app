import type { Proposta } from "@prisma/client";
import { db } from "../db";
import { lerConteudo, FORMAS_PAGAMENTO_PROPOSTA, PAGAMENTO_PADRAO, type FormaPagamentoProposta } from "../proposta";
import { dolaresPorExtenso } from "./extenso";
import { dataEUA, gerarContratoPDF, maisDiasUteis, type DadosContrato } from "./gerar";

/**
 * Contrato da proposta aprovada, montado com o que o cliente aprovou (a cópia em inglês da proposta: escopo, itens,
 * preço e forma de pagamento escolhida). Com o contrato assinado na tela, a assinatura vai no PDF.
 * A data da transação (e o prazo de 3 dias úteis para cancelar) conta da assinatura do contrato.
 */
export async function dadosContratoDaProposta(p: Proposta): Promise<DadosContrato | null> {
  if (p.resposta !== "APROVADA") return null;
  const c = lerConteudo(p.conteudo);
  const opcao = c.opcoes.find((o) => o.ordem === p.opcaoOrdem);
  if (!opcao) return null;
  const orc = await db.orcamento.findUnique({ where: { id: p.orcamentoId }, include: { cliente: true } });
  const quando = p.contratoAssinadoEm ?? new Date();
  const escopo = [
    `${opcao.nome}${opcao.descricao ? `: ${opcao.descricao}` : ""}`,
    ...(opcao.escopo ?? []).map((l) => `- ${l}`),
    ...(opcao.itens.length ? ["Materials and items included:", ...opcao.itens.map((i) => `- ${i}`)] : []),
  ].join("\n");
  const assinatura =
    p.contratoAssinadoEm && p.contratoAssinatura?.startsWith("data:image/png;base64,")
      ? {
          png: Buffer.from(p.contratoAssinatura.split(",")[1], "base64"),
          nome: p.contratoNome ?? c.cliente,
          data: dataEUA(p.contratoAssinadoEm),
          registro: `Signed electronically on ${p.contratoAssinadoEm.toLocaleString("en-US", { timeZone: "America/New_York" })} (ET)${p.contratoIp ? ` from IP ${p.contratoIp}` : ""}.`,
        }
      : undefined;
  return {
    data: dataEUA(quando),
    cancelarAte: dataEUA(maisDiasUteis(quando, 3)),
    cliente: {
      nome: c.cliente,
      endereco: c.endereco,
      contato: [orc?.cliente.telefone, orc?.cliente.email].filter(Boolean).join("  ·  "),
    },
    projeto: c.projeto,
    escopo,
    naoIncluso: "Any work not listed above. Changes to the scope are extra work, billed separately as agreed in a written change order.",
    precoCent: opcao.precoCent,
    precoExtenso: dolaresPorExtenso(opcao.precoCent),
    pagamento: FORMAS_PAGAMENTO_PROPOSTA[p.formaPagamento as FormaPagamentoProposta]?.texto ?? PAGAMENTO_PADRAO,
    inicio: "To be confirmed in writing",
    termino: opcao.dias > 0 ? `About ${opcao.dias} working days after the start date` : "To be confirmed in writing by the Contractor",
    assinaturaCliente: assinatura,
  };
}

export async function contratoDaPropostaPDF(p: Proposta) {
  const d = await dadosContratoDaProposta(p);
  return d ? gerarContratoPDF(d) : null;
}
