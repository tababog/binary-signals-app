/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { usuarioAtual } from "@/lib/auth";
import { getT } from "@/i18n/servidor";
import { Portfolio, RodapeEmpresa } from "@/components/Portfolio";
import { RespostaProposta } from "@/components/RespostaProposta";
import { AssinarContrato } from "@/components/AssinarContrato";
import { CLAUSULA_TRABALHO_EXTRA, FORMAS_PAGAMENTO_PROPOSTA, completarEscopo, VALIDADE_DIAS, lerConteudo, substituida, vencida, type FormaPagamentoProposta } from "@/lib/proposta";
import { EMPRESA } from "@/lib/empresa";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: `Your proposal · ${EMPRESA.marca}`, robots: { index: false, follow: false } };

const dataLonga = (d: Date) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });
const dolar = (c: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: c % 100 ? 2 : 0 }).format(c / 100);

/** Proposta para o cliente (pública, por link): portfólio inteiro e, no final, o orçamento com assinatura. Sempre em inglês. */
export default async function PaginaProposta({ params }: { params: { token: string } }) {
  const proposta = await db.proposta.findUnique({ where: { token: params.token } });
  if (!proposta) notFound();

  // Administrador logado vê a prévia sem marcar como "vista" e sem poder responder
  const usuario = await usuarioAtual();
  const previa = usuario?.papel === "ADMIN";
  if (!previa && !proposta.vistaEm) await db.proposta.update({ where: { id: proposta.id }, data: { vistaEm: new Date() } });

  const c = await completarEscopo(proposta);
  const expirou = vencida(proposta.criadaEm);
  const trocada = await substituida(proposta.id, proposta.orcamentoId);
  const fechada = proposta.resposta === "APROVADA" || proposta.resposta === "RECUSADA";
  const escolhida = c.opcoes.find((o) => o.ordem === proposta.opcaoOrdem);

  return (
    <main className="min-h-screen bg-white">
      {previa && (
        <div className="bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-900">
          {getT()("Prévia: é assim que o cliente vê. Você está logado no app, então as respostas ficam desligadas aqui.")}
        </div>
      )}
      <Portfolio />

      <section id="estimate" className="mx-auto mt-11 max-w-4xl border-t-[6px] border-logo px-4 pt-2">
        <h2 className="mb-3 mt-6 text-2xl font-bold text-logo">Your Estimate</h2>
        <dl className="mb-4 grid gap-x-5 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div><dt className="font-semibold">Prepared for</dt><dd className="text-stone-600">{c.cliente}</dd></div>
          {c.endereco && <div><dt className="font-semibold">Project address</dt><dd className="text-stone-600">{c.endereco}</dd></div>}
          <div><dt className="font-semibold">Estimate #</dt><dd className="text-stone-600">{c.numero} · {dataLonga(proposta.criadaEm)}</dd></div>
          <div><dt className="font-semibold">Project</dt><dd className="text-stone-600">{c.projeto}</dd></div>
        </dl>

        {fechada ? (
          <div className={`rounded-2xl p-4 ${proposta.resposta === "APROVADA" ? "bg-emerald-50 text-emerald-900" : "bg-stone-100 text-stone-800"}`}>
            {proposta.resposta === "APROVADA" && escolhida ? (
              <>
                <p className="text-lg font-bold">Thank you! Your approval and signature were received.</p>
                <p className="mt-1 font-semibold">
                  Approved: {escolhida.nome} option, {dolar(escolhida.precoCent)}. Signed by {proposta.nomeAssinatura} on {dataLonga(proposta.respondidaEm!)}.
                </p>
                {proposta.assinatura && <img src={proposta.assinatura} alt="Signature" className="mt-3 h-20 rounded bg-white" />}
                {proposta.formaPagamento && (
                  <p className="mt-2 text-sm">Payment: {FORMAS_PAGAMENTO_PROPOSTA[proposta.formaPagamento as FormaPagamentoProposta]?.texto}</p>
                )}
                {!EMPRESA.temContrato && <p className="mt-2 text-sm">We will contact you shortly with the contract and the start date.</p>}
              </>
            ) : (
              <p className="font-semibold">Thank you for letting us know. You declined this proposal. If anything changes, we would be glad to help with your project.</p>
            )}
          </div>
        ) : null}
        {proposta.resposta === "APROVADA" && escolhida && EMPRESA.temContrato && (
          <div id="contract" className="mt-6 scroll-mt-4 rounded-2xl border-2 border-logo p-4">
            <h3 className="text-xl font-bold text-logo">{proposta.contratoAssinadoEm ? "Your signed contract" : "Next step: sign your contract"}</h3>
            {proposta.contratoAssinadoEm ? (
              <>
                <p className="mt-2 font-semibold text-emerald-800">
                  Contract signed by {proposta.contratoNome} on {dataLonga(proposta.contratoAssinadoEm)}. Thank you! We will contact you to confirm the start date.
                </p>
                {proposta.contratoAssinatura && <img src={proposta.contratoAssinatura} alt="Contract signature" className="mt-3 h-20 rounded bg-white" />}
                <a href={`/p/${params.token}/contrato`} target="_blank" className="mt-3 inline-block rounded-xl bg-logo px-4 py-3 font-bold text-white">Download your signed contract (PDF)</a>
                <p className="mt-2 text-sm text-stone-600">Under Connecticut law you may cancel within three business days. The Notice of Cancellation is at the end of the contract.</p>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm text-stone-700">
                  This Home Improvement Contract follows the {escolhida.nome} option you approved. Please read it and sign below.
                </p>
                <ul className="my-3 space-y-1 rounded-xl bg-stone-50 p-3 text-sm">
                  <li><b>Contract price:</b> {dolar(escolhida.precoCent)}</li>
                  <li><b>Payment:</b> {FORMAS_PAGAMENTO_PROPOSTA[proposta.formaPagamento as FormaPagamentoProposta]?.texto ?? "As agreed"}</li>
                  <li><b>Schedule:</b> start date to be confirmed in writing{escolhida.dias > 0 ? `; about ${escolhida.dias} working days of work` : ""}.</li>
                  <li><b>Extra work:</b> changes to the scope are billed separately, as agreed in a written change order.</li>
                  <li><b>Your right to cancel:</b> you may cancel within three business days after signing (Notice of Cancellation included).</li>
                </ul>
                <a href={`/p/${params.token}/contrato`} target="_blank" className="mb-4 inline-block rounded-xl border-2 border-logo px-4 py-3 font-bold text-logo">Read the full contract (PDF)</a>
                <AssinarContrato token={params.token} nomeInicial={proposta.nomeAssinatura ?? c.cliente} hoje={dataLonga(new Date())} previa={previa} />
              </>
            )}
          </div>
        )}
        {!fechada && (
          <>
            <ul className="mb-4 list-disc space-y-1 pl-5 text-sm text-stone-600">
              <li>
                <b className="text-stone-800">Extra work:</b> {CLAUSULA_TRABALHO_EXTRA}
              </li>
              <li>This estimate is valid for {VALIDADE_DIAS} days.</li>
              <li>{EMPRESA.temContrato ? "After you approve, you will receive the home improvement contract to sign. Under Connecticut law you may cancel within three business days." : "After you approve, we will contact you with the contract and the start date."}</li>
            </ul>
            {trocada ? (
              <div className="rounded-2xl bg-amber-50 p-4 font-semibold text-amber-900">This proposal was replaced by a newer one. Please use the latest link we sent you.</div>
            ) : expirou ? (
              <div className="rounded-2xl bg-amber-50 p-4 font-semibold text-amber-900">This estimate has expired. Please contact us for an updated proposal.</div>
            ) : (
              <RespostaProposta token={params.token} opcoes={c.opcoes} hoje={dataLonga(new Date())} previa={previa} />
            )}
          </>
        )}
      </section>
      <RodapeEmpresa />
    </main>
  );
}
