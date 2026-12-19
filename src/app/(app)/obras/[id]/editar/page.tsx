import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { exigirAdmin } from "@/lib/auth";
import { Cabecalho, Voltar } from "@/components/ui";
import { Formulario } from "@/components/Formulario";
import { CamposObra } from "@/components/CamposObra";
import { BotaoEnviar } from "@/components/BotaoEnviar";
import { excluirObra, salvarObra } from "../../actions";
import { getT } from "@/i18n/servidor";

export default async function EditarObra({ params }: { params: { id: string } }) {
  await exigirAdmin();
  const t = getT();
  const [obra, clientes] = await Promise.all([
    db.obra.findUnique({ where: { id: params.id }, include: { _count: { select: { lancamentos: true, registros: true, extras: true, recibos: true } } } }),
    db.cliente.findMany({ orderBy: { nome: "asc" }, select: { id: true, nome: true, endereco: true } }),
  ]);
  if (!obra) notFound();
  const vazia = obra._count.lancamentos + obra._count.registros + obra._count.extras + obra._count.recibos === 0;

  return (
    <>
      <Voltar href={`/obras/${obra.id}`} rotulo={obra.nome} />
      <Cabecalho titulo={t("Editar obra")} />
      <div className="cartao">
        <Formulario acao={salvarObra.bind(null, obra.id)}>
          <CamposObra valor={obra} clientes={clientes} />
          <BotaoEnviar>{t("Salvar alterações")}</BotaoEnviar>
        </Formulario>
      </div>
      <div id="excluir" className="cartao mt-6 scroll-mt-20 border-red-200">
        <h2 className="mb-1 text-red-800">{t("Excluir obra")}</h2>
        <p className="text-sm text-stone-600">{t("Use para uma obra que não foi feita (cadastrada por engano ou que o cliente desistiu).")}</p>
        {vazia ? (
          <p className="mt-2 text-sm text-emerald-800">{t("Esta obra não tem lançamentos, horas, extras nem recibos: pode excluir sem perder nada.")}</p>
        ) : (
          <div className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-900">
            <p className="font-semibold">{t("Junto com a obra serão apagados:")}</p>
            <ul className="mt-1 list-disc pl-5">
              {obra._count.lancamentos > 0 && <li>{t("{n} lançamento(s) do fluxo de caixa (despesas e pagamentos)", { n: obra._count.lancamentos })}</li>}
              {obra._count.registros > 0 && <li>{t("{n} registro(s) de ponto da equipe", { n: obra._count.registros })}</li>}
              {obra._count.extras > 0 && <li>{t("{n} trabalho(s) extra(s)", { n: obra._count.extras })}</li>}
              {obra._count.recibos > 0 && <li>{t("{n} recibo(s) enviado(s) pela equipe", { n: obra._count.recibos })}</li>}
            </ul>
            <p className="mt-1">{t("Se a obra foi feita, não exclua: mude a situação para Concluída ou Pausada.")}</p>
          </div>
        )}
        <form action={excluirObra.bind(null, obra.id)} className="mt-3">
          <BotaoEnviar className="botao-perigo w-full" confirmar={t("Excluir a obra \"{nome}\"? Isso não pode ser desfeito.", { nome: obra.nome })}>
            {t("Excluir obra")}
          </BotaoEnviar>
        </form>
      </div>
    </>
  );
}
