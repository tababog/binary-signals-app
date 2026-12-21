import webpush from "web-push";
import { db } from "./db";

/**
 * Avisos no celular (notificação push) para os administradores: proposta aprovada/recusada, cliente quer conversar,
 * contrato assinado. As chaves VAPID são geradas pelo próprio app na primeira vez e ficam no banco (Configuracao),
 * para não precisar cadastrar nada na Vercel. Funciona no Android e no iPhone (iOS 16.4+, app na tela inicial).
 */

// Identifica quem manda os avisos (exigido pelo padrão; a Apple não aceita "localhost")
const ASSUNTO = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || "tababog-obras.vercel.app"}`;

type Chaves = { publicKey: string; privateKey: string };
let cache: Chaves | null = null;

export async function chavesAviso(): Promise<Chaves> {
  if (cache) return cache;
  const salvo = await db.configuracao.findUnique({ where: { chave: "vapid" } });
  if (salvo) return (cache = JSON.parse(salvo.valor) as Chaves);
  const novas = webpush.generateVAPIDKeys();
  // Dois pedidos ao mesmo tempo: fica a primeira chave gravada
  await db.configuracao.upsert({ where: { chave: "vapid" }, create: { chave: "vapid", valor: JSON.stringify(novas) }, update: {} });
  const final = await db.configuracao.findUniqueOrThrow({ where: { chave: "vapid" } });
  return (cache = JSON.parse(final.valor) as Chaves);
}

export type Aviso = Record<"pt" | "en" | "es", { titulo: string; corpo: string }> & { url: string };

/** Manda o aviso para todos os aparelhos dos administradores, no idioma de cada um. Nunca lança erro. */
export async function avisarAdmins(aviso: Aviso, soUsuarioId?: string) {
  try {
    const chaves = await chavesAviso();
    const inscricoes = await db.inscricaoAviso.findMany({ where: { usuario: { papel: "ADMIN", ativo: true }, ...(soUsuarioId ? { usuarioId: soUsuarioId } : {}) }, include: { usuario: { select: { idioma: true } } } });
    await Promise.all(
      inscricoes.map(async (i) => {
        const texto = aviso[(i.usuario.idioma as "pt" | "en" | "es") in aviso ? (i.usuario.idioma as "pt" | "en" | "es") : "pt"];
        try {
          await webpush.sendNotification(
            { endpoint: i.endpoint, keys: { p256dh: i.p256dh, auth: i.auth } },
            JSON.stringify({ titulo: texto.titulo, corpo: texto.corpo, url: aviso.url }),
            { vapidDetails: { subject: ASSUNTO, publicKey: chaves.publicKey, privateKey: chaves.privateKey }, TTL: 60 * 60 * 24, timeout: 8000 },
          );
        } catch (e) {
          // Aparelho que desinstalou ou tirou a permissão: a inscrição não vale mais
          const status = (e as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) await db.inscricaoAviso.delete({ where: { id: i.id } }).catch(() => {});
          else console.warn("Aviso no celular falhou:", status ?? (e as Error).message);
        }
      }),
    );
  } catch (e) {
    console.warn("Avisos no celular:", (e as Error).message);
  }
}
