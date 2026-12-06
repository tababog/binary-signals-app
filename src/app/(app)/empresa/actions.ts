"use server";

import { getT } from "@/i18n/servidor";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { exigirAdmin } from "@/lib/auth";
import { lerData, paraCentavos } from "@/lib/format";
import { apagarComprovante, salvarComprovante } from "@/lib/uploads";
import type { EstadoForm } from "@/components/Formulario";

function atualizar() {
  // O rateio muda o custo de todas as obras
  revalidatePath("/", "layout");
}

/** Custo fixo cadastrado à mão: só é usado por empresa sem a planilha de fluxo de caixa ligada. */
export async function cadastrarCustoFixo(_e: EstadoForm, form: FormData): Promise<EstadoForm> {
  await exigirAdmin();
  const nome = String(form.get("nome") ?? "").trim();
  const valorCent = paraCentavos(form.get("valor"));
  const periodicidade = String(form.get("periodicidade") ?? "MENSAL");
  if (!nome) return { erro: getT()("Dê um nome ao custo fixo (ex.: aluguel do galpão).") };
  if (valorCent <= 0) return { erro: getT()("Informe o valor.") };
  if (!["SEMANAL", "MENSAL", "ANUAL"].includes(periodicidade)) return { erro: getT()("Escolha a periodicidade.") };
  await db.custoFixo.create({ data: { nome, valorCent, periodicidade } });
  atualizar();
  return {};
}

export async function excluirCustoFixo(id: string) {
  await exigirAdmin();
  // Nunca apaga a cópia que veio da planilha
  await db.custoFixo.deleteMany({ where: { id, origem: null } });
  atualizar();
}

export async function lancarGastoEmpresa(_e: EstadoForm, form: FormData): Promise<EstadoForm> {
  await exigirAdmin();
  const descricao = String(form.get("descricao") ?? "").trim();
  const valorCent = paraCentavos(form.get("valor"));
  if (!descricao) return { erro: getT()("Descreva o gasto (ex.: serra circular).") };
  if (valorCent <= 0) return { erro: getT()("Informe o valor.") };

  let comprovante: string | null = null;
  try {
    comprovante = await salvarComprovante(form.get("comprovante"));
  } catch (e) {
    return { erro: getT()((e as Error).message) };
  }
  await db.gastoEmpresa.create({ data: { descricao, valorCent, data: lerData(form.get("data")) ?? new Date(), comprovante } });
  atualizar();
  return {};
}

export async function excluirGastoEmpresa(id: string) {
  await exigirAdmin();
  const gasto = await db.gastoEmpresa.delete({ where: { id } });
  await apagarComprovante(gasto.comprovante);
  atualizar();
}

