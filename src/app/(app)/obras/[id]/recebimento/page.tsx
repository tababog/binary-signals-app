import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { exigirAdmin } from "@/lib/auth";
import { campoData, data, dinheiro } from "@/lib/format";
import Link from "next/link";
import { TextoUsuario } from "@/components/TextoUsuario";
import { FORMAS_PAGAMENTO } from "@/lib/constantes";
import { Cabecalho, Campo, Voltar } from "@/components/ui";
import { Formulario } from "@/components/Formulario";
import { BotaoEnviar } from "@/components/BotaoEnviar";
import { FotoRecibo } from "@/components/FotoRecibo";
import { lancarRecebimento } from "../../actions";
import { getT } from "@/i18n/servidor";

// A leitura do comprovante pela IA (ação chamada desta página) leva de 10 a 30 segundos
export const maxDuration = 60;

export default async function NovoRecebimento({ params }: { params: { id: string } }) {
  await exigirAdmin();
  const t = getT();
  const obra = await db.obra.findUnique({ where: { id: params.id }, include: { cliente: true } });
  if (!obra) notFound();
  // Pagamentos que já entraram: corrigir um valor errado é por aqui também (botão Editar)
  const pagamentos = await db.lancamento.findMany({ where: { obraId: obra.id, tipo: "ENTRADA" }, orderBy: [{ data: "desc" }, { criadoEm: "desc" }] });

  return (
    <>
      <Voltar href={`/obras/${obra.id}?aba=caixa`} rotulo={obra.nome} />
      <Cabecalho titulo={t("Registrar pagamento do cliente")} subtitulo={t("{cliente} — entra no caixa desta obra", { cliente: obra.cliente.nome })} />
      <div className="cartao max-w-2xl">
        <Formulario acao={lancarRecebimento.bind(null, obra.id)}>
          <FotoRecibo rotulo={t("Comprovante (opcional): o app lê e preenche os campos")} ler="RECEBIMENTO" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo={t("Valor recebido *")}>
              <input className="campo text-lg" name="valor" inputMode="decimal" placeholder="0.00" required />
            </Campo>
            <Campo rotulo={t("Data")}>
              <input className="campo" name="data" type="date" defaultValue={campoData(new Date())} />
            </Campo>
            <Campo rotulo={t("Forma de pagamento")}>
              <select className="campo" name="formaPagamento" defaultValue="">
                <option value="">—</option>
                {FORMAS_PAGAMENTO.map((f) => <option key={f} value={f}>{t(f)}</option>)}
              </select>
            </Campo>
            <Campo rotulo={t("Descrição")}>
              <input className="campo" name="descricao" placeholder={t("Ex.: Entrada, 2ª parcela...")} />
            </Campo>
          </div>
          <BotaoEnviar>{t("Salvar recebimento")}</BotaoEnviar>
        </Formulario>
      </div>

      <div className="cartao mt-4 max-w-2xl">
        <h2 className="mb-1">{t("Pagamentos já lançados nesta obra")}</h2>
        <p className="mb-2 text-sm text-stone-600">{t("Lançou um valor errado? Toque em Editar no pagamento para corrigir. Não lance de novo.")}</p>
        {pagamentos.length === 0 ? (
          <p className="py-3 text-sm text-stone-500">{t("Nenhum pagamento lançado ainda.")}</p>
        ) : (
          <ul className="divide-y divide-stone-100 text-sm">
            {pagamentos.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="block"><TextoUsuario texto={p.descricao} /></span>
                  <span className="block text-xs text-stone-500">{[data(p.data), p.formaPagamento && t(p.formaPagamento)].filter(Boolean).join(" · ")}</span>
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="font-semibold tabular-nums text-emerald-700">{dinheiro(p.valorCent)}</span>
                  <Link href={`/obras/${obra.id}/lancamento/${p.id}`} className="botao-secundario px-3 py-1.5 text-sm">{t("Editar")}</Link>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
