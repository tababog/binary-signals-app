"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { exigirAdmin } from "@/lib/auth";
import { avisarAdmins, chavesAviso } from "@/lib/avisos";

/** Chave pública dos avisos, para o celular se inscrever. */
export async function chavePublicaAviso() {
  await exigirAdmin();
  return (await chavesAviso()).publicKey;
}

/** Guarda a inscrição deste aparelho para receber avisos (um administrador pode ter vários aparelhos). */
export async function salvarInscricaoAviso(inscricao: { endpoint: string; keys: { p256dh: string; auth: string } }) {
  const usuario = await exigirAdmin();
  if (!inscricao?.endpoint?.startsWith("https://") || !inscricao.keys?.p256dh || !inscricao.keys?.auth) return { erro: "Inscrição inválida." };
  const navegador = (headers().get("user-agent") ?? "").slice(0, 300) || null;
  await db.inscricaoAviso.upsert({
    where: { endpoint: inscricao.endpoint },
    create: { usuarioId: usuario.id, endpoint: inscricao.endpoint, p256dh: inscricao.keys.p256dh, auth: inscricao.keys.auth, navegador },
    update: { usuarioId: usuario.id, p256dh: inscricao.keys.p256dh, auth: inscricao.keys.auth, navegador },
  });
  return { ok: true };
}

export async function removerInscricaoAviso(endpoint: string) {
  const usuario = await exigirAdmin();
  await db.inscricaoAviso.deleteMany({ where: { endpoint, usuarioId: usuario.id } });
  return { ok: true };
}

/** Aviso de teste para os aparelhos de quem tocou no botão. */
export async function testarAviso() {
  const usuario = await exigirAdmin();
  await avisarAdmins({
    pt: { titulo: "Avisos ligados ✓", corpo: "Você vai receber aqui quando um cliente responder a proposta ou assinar o contrato." },
    en: { titulo: "Notifications on ✓", corpo: "You'll get a notice here when a client answers a proposal or signs a contract." },
    es: { titulo: "Avisos activados ✓", corpo: "Recibirá aquí cuando un cliente responda una propuesta o firme un contrato." },
    url: "/",
  }, usuario.id);
  return { ok: true };
}
