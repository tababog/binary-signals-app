import { db } from "@/lib/db";
import { contratoDaPropostaPDF } from "@/lib/contrato/da-proposta";

/** Contrato da proposta aprovada em PDF (público pelo link da proposta): para ler antes de assinar e baixar depois. */
export async function GET(_req: Request, { params }: { params: { token: string } }) {
  const proposta = await db.proposta.findUnique({ where: { token: params.token } });
  if (!proposta || proposta.resposta !== "APROVADA") return new Response("Not found", { status: 404 });
  const pdf = await contratoDaPropostaPDF(proposta);
  if (!pdf) return new Response("Not found", { status: 404 });
  const nome = `${proposta.contratoAssinadoEm ? "Signed contract" : "Contract"}.pdf`;
  return new Response(Buffer.from(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${nome}"`, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
