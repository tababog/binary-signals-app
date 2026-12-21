"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { lerConteudo, substituida, vencida } from "@/lib/proposta";
import { avisarAdmins } from "@/lib/avisos";

const usd = (c: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: c % 100 ? 2 : 0 }).format(c / 100);

/** Aviso no celular dos administradores quando o cliente responde (regra: ninguém precisa ficar olhando o app). */
async function avisarResposta(tipo: "APROVADA" | "RECUSADA" | "FALAR" | "ASSINADO", conteudo: string, orcamentoId: string, ordem: number | null, mensagem: string | null) {
  const c = lerConteudo(conteudo);
  const op = c.opcoes.find((o) => o.ordem === ordem);
  const valor = op ? usd(op.precoCent) : "";
  const recado = mensagem ? ` · "${mensagem.slice(0, 120)}"` : "";
  const textos = {
    APROVADA: { pt: [`✅ ${c.cliente} aprovou a proposta`, `${op?.nome ?? ""} ${valor}${recado}`], en: [`✅ ${c.cliente} approved the proposal`, `${op?.nome ?? ""} ${valor}${recado}`], es: [`✅ ${c.cliente} aprobó la propuesta`, `${op?.nome ?? ""} ${valor}${recado}`] },
    RECUSADA: { pt: [`❌ ${c.cliente} recusou a proposta`, `${c.projeto}${recado}`], en: [`❌ ${c.cliente} declined the proposal`, `${c.projeto}${recado}`], es: [`❌ ${c.cliente} rechazó la propuesta`, `${c.projeto}${recado}`] },
    FALAR: { pt: [`💬 ${c.cliente} quer conversar`, `${c.projeto}${recado}`], en: [`💬 ${c.cliente} wants to talk`, `${c.projeto}${recado}`], es: [`💬 ${c.cliente} quiere conversar`, `${c.projeto}${recado}`] },
    ASSINADO: { pt: [`✍ ${c.cliente} assinou o contrato`, `${op?.nome ?? ""} ${valor}`], en: [`✍ ${c.cliente} signed the contract`, `${op?.nome ?? ""} ${valor}`], es: [`✍ ${c.cliente} firmó el contrato`, `${op?.nome ?? ""} ${valor}`] },
  }[tipo];
  const par = (k: "pt" | "en" | "es") => ({ titulo: textos[k][0], corpo: textos[k][1].trim() });
  await avisarAdmins({ pt: par("pt"), en: par("en"), es: par("es"), url: `/orcamentos/${orcamentoId}` });
}

export type EstadoResposta = { erro?: string; ok?: string } | undefined;

const ASSINATURA_MAX = 400_000;

/**
 * Resposta do cliente à proposta (página pública, sem login; o token do link é a autorização).
 * Aprovar exige a opção, o nome completo e a assinatura; grava data, IP e navegador.
 * Aprovada: orçamento vira "Aprovado" e a visita "Fechou contrato" (encerra os follow-ups).
 * Recusada: orçamento vira "Recusado". "Falar": avisa no Painel e o cliente ainda pode aprovar depois.
 */
export async function responderProposta(token: string, _: EstadoResposta, form: FormData): Promise<EstadoResposta> {
  const proposta = await db.proposta.findUnique({ where: { token }, include: { orcamento: true } });
  if (!proposta) return { erro: "This proposal link is not valid." };
  if (proposta.resposta === "APROVADA" || proposta.resposta === "RECUSADA") return { erro: "This proposal has already been answered." };
  if (await substituida(proposta.id, proposta.orcamentoId)) return { erro: "This proposal was replaced by a newer one. Please use the latest link we sent you." };

  const acao = String(form.get("acao") ?? "");
  const nome = String(form.get("nome") ?? "").trim().slice(0, 120);
  const mensagem = String(form.get("mensagem") ?? "").trim().slice(0, 2000) || null;
  const h = headers();
  const registro = {
    respondidaEm: new Date(),
    ip: (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "").split(",")[0].trim().slice(0, 64) || null,
    navegador: (h.get("user-agent") ?? "").slice(0, 300) || null,
    respostaVista: false,
    // Se o cliente não escreveu nada agora, mantém o recado anterior (ex.: pediu para conversar e depois respondeu)
    mensagem: mensagem ?? proposta.mensagem,
  };

  if (acao === "APROVAR") {
    if (vencida(proposta.criadaEm)) return { erro: "This proposal has expired. Please contact us for an updated estimate." };
    const ordem = Number(form.get("opcao"));
    const opcao = lerConteudo(proposta.conteudo).opcoes.find((o) => o.ordem === ordem);
    if (!opcao) return { erro: "Please choose one of the options above." };
    const forma = opcao.pagamentos.length === 1 ? opcao.pagamentos[0] : String(form.get("pagamento") ?? "");
    if (!(opcao.pagamentos as string[]).includes(forma)) return { erro: "Please choose how you would like to pay." };
    if (nome.length < 3) return { erro: "Please type your full name." };
    const assinatura = String(form.get("assinatura") ?? "");
    if (!assinatura.startsWith("data:image/png;base64,") || assinatura.length < 2000) return { erro: "Please sign in the box." };
    if (assinatura.length > ASSINATURA_MAX) return { erro: "The signature is too large. Please clear it and sign again." };
    if (form.get("aceiteExtras") !== "on") return { erro: "Please confirm that you understand the extra work terms." };

    await db.$transaction([
      db.proposta.update({ where: { id: proposta.id }, data: { ...registro, resposta: "APROVADA", opcaoOrdem: ordem, formaPagamento: forma, aceitouExtras: true, nomeAssinatura: nome, assinatura } }),
      db.orcamento.update({ where: { id: proposta.orcamentoId }, data: { status: "APROVADO" } }),
      ...(proposta.orcamento.visitaId ? [db.visita.update({ where: { id: proposta.orcamento.visitaId }, data: { resultado: "FECHOU" } })] : []),
    ]);
    revalidatePath(`/p/${token}`);
    await avisarResposta("APROVADA", proposta.conteudo, proposta.orcamentoId, ordem, registro.mensagem);
    return { ok: "APROVADA" };
  }

  if (acao === "RECUSAR") {
    await db.$transaction([
      db.proposta.update({ where: { id: proposta.id }, data: { ...registro, resposta: "RECUSADA", nomeAssinatura: nome || null } }),
      db.orcamento.update({ where: { id: proposta.orcamentoId }, data: { status: "RECUSADO" } }),
    ]);
    revalidatePath(`/p/${token}`);
    await avisarResposta("RECUSADA", proposta.conteudo, proposta.orcamentoId, null, registro.mensagem);
    return { ok: "RECUSADA" };
  }

  if (acao === "FALAR") {
    await db.proposta.update({ where: { id: proposta.id }, data: { ...registro, resposta: "FALAR", nomeAssinatura: nome || null } });
    revalidatePath(`/p/${token}`);
    await avisarResposta("FALAR", proposta.conteudo, proposta.orcamentoId, null, registro.mensagem);
    return { ok: "FALAR" };
  }

  return { erro: "Please choose an answer." };
}

/** Depois de aprovar a proposta, o cliente assina o contrato na tela (nome, assinatura, data, IP e navegador). */
export async function assinarContrato(token: string, _: EstadoResposta, form: FormData): Promise<EstadoResposta> {
  const proposta = await db.proposta.findUnique({ where: { token } });
  if (!proposta || proposta.resposta !== "APROVADA") return { erro: "This contract is not available." };
  if (proposta.contratoAssinadoEm) return { erro: "This contract has already been signed." };
  if (form.get("li") !== "on") return { erro: "Please confirm that you have read the contract." };
  const nome = String(form.get("nome") ?? "").trim().slice(0, 120);
  if (nome.length < 3) return { erro: "Please type your full name." };
  const assinatura = String(form.get("assinatura") ?? "");
  if (!assinatura.startsWith("data:image/png;base64,") || assinatura.length < 2000) return { erro: "Please sign in the box." };
  if (assinatura.length > ASSINATURA_MAX) return { erro: "The signature is too large. Please clear it and sign again." };
  const h = headers();
  await db.proposta.update({
    where: { id: proposta.id },
    data: {
      contratoAssinadoEm: new Date(),
      contratoNome: nome,
      contratoAssinatura: assinatura,
      contratoIp: (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "").split(",")[0].trim().slice(0, 64) || null,
      contratoNavegador: (h.get("user-agent") ?? "").slice(0, 300) || null,
      // Volta a aparecer no Painel do administrador
      respostaVista: false,
    },
  });
  revalidatePath(`/p/${token}`);
  revalidatePath("/");
  await avisarResposta("ASSINADO", proposta.conteudo, proposta.orcamentoId, proposta.opcaoOrdem, null);
  return { ok: "ASSINADO" };
}
