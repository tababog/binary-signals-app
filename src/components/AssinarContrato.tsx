"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { assinarContrato, type EstadoResposta } from "@/app/p/[token]/actions";

function Botao() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="w-full rounded-xl bg-marca-600 px-3 py-3 text-base font-bold text-white hover:bg-marca-700 disabled:opacity-60">
      {pending ? "Sending..." : "Sign the contract"}
    </button>
  );
}

/** Assinatura do contrato na tela, logo depois de o cliente aprovar a proposta (sempre em inglês). */
export function AssinarContrato({ token, nomeInicial, hoje, previa }: { token: string; nomeInicial: string; hoje: string; previa: boolean }) {
  const [estado, despachar] = useFormState<EstadoResposta, FormData>(assinarContrato.bind(null, token), undefined);
  const [erro, setErro] = useState<string | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const desenhando = useRef(false);
  const assinou = useRef(false);

  function preparar() {
    const c = canvas.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.width = Math.round(r.width * 2);
    c.height = Math.round(r.height * 2);
    const x = c.getContext("2d")!;
    x.scale(2, 2);
    x.lineWidth = 2.2;
    x.lineCap = "round";
    x.lineJoin = "round";
    x.strokeStyle = "#1b3f7d";
    assinou.current = false;
    if (campo.current) campo.current.value = "";
  }
  useEffect(preparar, []);
  const ponto = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  if (estado?.ok) return null;

  return (
    <form
      action={despachar}
      onSubmit={(e) => {
        setErro(null);
        const f = e.currentTarget;
        if (previa) {
          e.preventDefault();
          setErro("Preview only: signing is disabled while you are logged in to the app.");
        } else if (!(f.elements.namedItem("li") as HTMLInputElement).checked) {
          e.preventDefault();
          setErro("Please confirm that you have read the contract.");
        } else if (!(f.elements.namedItem("nome") as HTMLInputElement).value.trim()) {
          e.preventDefault();
          setErro("Please type your full name.");
        } else if (!assinou.current) {
          e.preventDefault();
          setErro("Please sign in the box.");
        }
      }}
      className="grid gap-3"
    >
      <input type="hidden" name="assinatura" ref={campo} />
      <label className="flex items-start gap-3 rounded-lg border border-stone-300 bg-white p-3 text-sm">
        <input type="checkbox" name="li" className="mt-0.5 h-5 w-5 flex-none accent-marca-600" />
        <span>I have read the Home Improvement Contract above, including the Notice of Cancellation, and I agree to its terms.</span>
      </label>
      <label className="text-sm font-semibold" htmlFor="contrato-nome">Full name</label>
      <input id="contrato-nome" name="nome" autoComplete="name" defaultValue={nomeInicial} className="w-full rounded-lg border border-stone-300 bg-white p-3 text-base" />
      <span className="text-sm font-semibold">Signature</span>
      <canvas
        ref={canvas}
        className="h-40 w-full touch-none rounded-lg border border-dashed border-stone-400 bg-white"
        aria-label="Contract signature box"
        onPointerDown={(e) => {
          desenhando.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          const x = e.currentTarget.getContext("2d")!;
          x.beginPath();
          x.moveTo(...ponto(e));
        }}
        onPointerMove={(e) => {
          if (!desenhando.current) return;
          const x = e.currentTarget.getContext("2d")!;
          x.lineTo(...ponto(e));
          x.stroke();
          assinou.current = true;
        }}
        onPointerUp={(e) => {
          desenhando.current = false;
          if (assinou.current && campo.current) campo.current.value = e.currentTarget.toDataURL("image/png");
        }}
      />
      <div className="flex justify-between text-sm text-stone-600">
        <span>Sign with your finger or mouse · Date: {hoje}</span>
        <button type="button" onClick={preparar} className="text-logo underline">Clear</button>
      </div>
      <Botao />
      {(erro || estado?.erro) && <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">{erro ?? estado?.erro}</p>}
    </form>
  );
}
