"use client";

import { useEffect, useState } from "react";
import { useT } from "@/i18n/cliente";
import { chavePublicaAviso, removerInscricaoAviso, salvarInscricaoAviso, testarAviso } from "@/app/(app)/avisos/actions";

type Estado = "carregando" | "sem-suporte" | "iphone-instalar" | "bloqueado" | "desligado" | "ligado";

function chaveParaBytes(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(padded);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

/** Liga os avisos no celular (notificação quando o cliente responde a proposta ou assina o contrato). */
export function AtivarAvisos() {
  const t = useT();
  const [estado, setEstado] = useState<Estado>("carregando");
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const iphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
      const instalado = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        return setEstado(iphone && !instalado ? "iphone-instalar" : "sem-suporte");
      }
      if (Notification.permission === "denied") return setEstado("bloqueado");
      const reg = await navigator.serviceWorker.getRegistration("/sw.js");
      const sub = await reg?.pushManager.getSubscription();
      setEstado(sub && Notification.permission === "granted" ? "ligado" : "desligado");
    })().catch(() => setEstado("sem-suporte"));
  }, []);

  async function ligar() {
    setOcupado(true);
    setMsg(null);
    try {
      const permissao = await Notification.requestPermission();
      if (permissao !== "granted") return setEstado(permissao === "denied" ? "bloqueado" : "desligado");
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const chave = await chavePublicaAviso();
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chaveParaBytes(chave) }));
      const r = await salvarInscricaoAviso(sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } });
      if ("erro" in r) throw new Error(r.erro);
      setEstado("ligado");
      await testarAviso();
      setMsg(t("Pronto! Mandei um aviso de teste para este celular."));
    } catch (e) {
      setMsg(t("Não consegui ligar os avisos ({motivo}).", { motivo: (e as Error).message }));
    } finally {
      setOcupado(false);
    }
  }

  async function desligar() {
    setOcupado(true);
    try {
      const reg = await navigator.serviceWorker.getRegistration("/sw.js");
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await removerInscricaoAviso(sub.endpoint);
        await sub.unsubscribe();
      }
      setEstado("desligado");
      setMsg(null);
    } finally {
      setOcupado(false);
    }
  }

  if (estado === "carregando") return null;
  return (
    <div className="cartao">
      <h2 className="mb-1">{t("🔔 Avisos no celular")}</h2>
      <p className="mb-3 text-sm text-stone-600">{t("Receba um aviso quando o cliente aprovar ou recusar a proposta, pedir para conversar ou assinar o contrato.")}</p>
      {estado === "ligado" && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="selo bg-emerald-100 text-emerald-800">{t("Ligados neste celular")}</span>
          <button type="button" disabled={ocupado} onClick={async () => { setOcupado(true); await testarAviso(); setMsg(t("Aviso de teste enviado.")); setOcupado(false); }} className="botao-secundario px-3 py-1.5 text-sm">{t("Testar")}</button>
          <button type="button" disabled={ocupado} onClick={desligar} className="text-sm text-stone-500 underline">{t("Desligar")}</button>
        </div>
      )}
      {estado === "desligado" && (
        <button type="button" disabled={ocupado} onClick={ligar} className="botao w-full">{ocupado ? t("Ligando...") : t("Ativar avisos neste celular")}</button>
      )}
      {estado === "iphone-instalar" && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{t("No iPhone, os avisos só funcionam com o app instalado: toque em Compartilhar → \"Adicionar à Tela de Início\", abra o app pelo ícone e volte aqui.")}</p>
      )}
      {estado === "bloqueado" && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{t("Os avisos estão bloqueados para este app. Libere nas configurações do celular (Notificações) e abra o app de novo.")}</p>
      )}
      {estado === "sem-suporte" && <p className="text-sm text-stone-500">{t("Este navegador não recebe avisos. Use o app instalado no celular (Chrome no Android, ou o ícone na tela inicial do iPhone).")}</p>}
      {msg && <p className="mt-2 text-sm text-stone-700">{msg}</p>}
    </div>
  );
}
