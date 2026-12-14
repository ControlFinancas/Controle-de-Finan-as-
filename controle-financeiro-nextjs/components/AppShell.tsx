"use client";

import { useEffect, useRef, useState } from "react";
import Header from "./Header";
import QuickEntry from "./QuickEntry";
import Inicio from "./Inicio";
import MeuMes from "./MeuMes";
import Casal from "./Casal";
import Lancamentos from "./Lancamentos";
import Boletos from "./Boletos";
import Categorias from "./Categorias";
import Metas from "./Metas";
import NomeLimpo from "./NomeLimpo";
import Simulador from "./Simulador";
import Exportar from "./Exportar";
import Modals from "./Modals";
import Paywall from "./Paywall";
import { initFinanceLogic } from "../lib/finance-logic";
import { initAnimations } from "../lib/animations";
import { firebaseConfigured } from "../lib/firebase";
import { reconcile, pushLocalState } from "../lib/sync";
import {
  cancelSub,
  subLabel,
  renewalDate,
  tierOf,
  daysLeft,
  extendSub,
  saveSub,
  type Sub,
} from "../lib/subscription";
import { startCheckout, PAYMENT_METHODS, type PaymentMethod } from "../lib/checkout";
import type { User } from "../lib/auth";

// Abas do aplicativo: cada seção aparece sozinha, sem rolagem infinita.
// Todas as seções continuam montadas (só escondidas com `hidden`) para a
// lógica imperativa da página (listeners, cálculos) continuar funcionando.
const TABS = [
  { id: "inicio", label: "Início" },
  { id: "meu-mes", label: "Meu mês" },
  { id: "lancamentos", label: "Lançamentos" },
  { id: "boletos", label: "Boletos" },
  { id: "nome-limpo", label: "Nome limpo" },
  { id: "casal", label: "Casal" },
  { id: "categorias", label: "Categorias" },
  { id: "metas", label: "Metas" },
  { id: "simulador", label: "Simulador" },
  { id: "exportar", label: "Planilha" },
] as const;

type TabId = (typeof TABS)[number]["id"];
const TAB_IDS = TABS.map((t) => t.id) as TabId[];
const TAB_KEY = "controle-financeiro-aba";

function initialTab(): TabId {
  if (typeof window === "undefined") return "inicio";
  // Compatibilidade: a antiga aba "resumo" virou a tela inicial.
  const hash = window.location.hash.replace("#", "").replace(/^resumo$/, "inicio");
  if ((TAB_IDS as string[]).includes(hash)) return hash as TabId;
  try {
    const saved = (window.localStorage.getItem(TAB_KEY) || "").replace(/^resumo$/, "inicio");
    if ((TAB_IDS as string[]).includes(saved)) return saved as TabId;
  } catch {
    // localStorage indisponível: fica no Início.
  }
  return "inicio";
}

export default function AppShell({
  user,
  sub,
  onSubscribed,
  onCancelSub,
  onLogout,
}: {
  user: User;
  sub: Sub | null;
  onSubscribed: (s: Sub) => void;
  onCancelSub: () => void;
  onLogout: () => void;
}) {
  const initialized = useRef(false);
  const [activeTab, setActiveTab] = useState<TabId>("inicio");
  const [showPaywall, setShowPaywall] = useState(false);
  const [renewing, setRenewing] = useState(false);
  const [subNote, setSubNote] = useState("");
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const tier = tierOf(sub);
  const premium = tier !== "free";
  const openUpgrade = () => setShowPaywall(true);

  useEffect(() => {
    // A lógica original é imperativa e registra listeners no DOM uma única
    // vez; por isso a inicialização é protegida contra execução duplicada.
    if (initialized.current) return;
    initialized.current = true;
    initFinanceLogic(user.id);
    initAnimations();
    setActiveTab(initialTab());
    // Sincronização com a nuvem (lib/sync.ts): primeiro lê a nuvem e
    // resolve local × nuvem (nunca apaga dados), depois cada salvamento
    // local sobe com atraso de 1,5 s. Ao voltar o foco, relê a nuvem —
    // é assim que site e app instalado enxergam um ao outro.
    let timer: ReturnType<typeof setTimeout> | null = null;
    let latestJson = "";
    const onVisible = () => {
      if (document.visibilityState === "visible") void reconcile(user);
    };
    const onFocus = () => void reconcile(user);
    const onOnline = () => void reconcile(user, true);
    if (firebaseConfigured() && user.idToken) {
      (window as unknown as { __cfCloudSave?: (json: string) => void }).__cfCloudSave = (
        json: string
      ) => {
        latestJson = json;
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          void pushLocalState(user, latestJson);
        }, 1500);
      };
      void reconcile(user, true);
      document.addEventListener("visibilitychange", onVisible);
      window.addEventListener("focus", onFocus);
      window.addEventListener("online", onOnline);
    }
    return () => {
      (window as unknown as { __cfCloudSave?: (json: string) => void }).__cfCloudSave = undefined;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", onOnline);
      if (timer) clearTimeout(timer);
    };
  }, []);

  function chooseTab(id: TabId) {
    setActiveTab(id);
    try {
      window.localStorage.setItem(TAB_KEY, id);
      window.history.replaceState(null, "", `#${id}`);
    } catch {
      // Sem localStorage ou sem histórico: a aba muda do mesmo jeito.
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const left = daysLeft(sub);
  const showRenewBanner =
    !!sub && tier !== "free" && left > 0 && left <= 3 && !bannerDismissed &&
    (typeof window === "undefined" ||
      window.localStorage.getItem("controle-financeiro-lembrete-renovacao") !== sub.expiresAt);

  function dismissBanner() {
    setBannerDismissed(true);
    try {
      if (sub) window.localStorage.setItem("controle-financeiro-lembrete-renovacao", sub.expiresAt);
    } catch {}
  }

  // Renovação em um toque (simulada, como o checkout): usa a última forma
  // de pagamento lembrada e soma o período ao vencimento atual.
  async function renew() {
    if (!sub || sub.plan === "trial" || renewing) return;
    let method: PaymentMethod = "pix";
    try {
      const saved = window.localStorage.getItem("controle-financeiro-metodo-pagamento");
      if (saved === "pix" || saved === "cartao" || saved === "boleto") method = saved;
    } catch {}
    setRenewing(true);
    setSubNote("");
    try {
      await startCheckout(sub.plan, method);
      const extended = extendSub(sub, sub.plan);
      saveSub(user.id, extended);
      onSubscribed(extended);
      const label = PAYMENT_METHODS.find((m) => m.id === method)?.label || method;
      setSubNote(
        `Premium renovado (simulação) no ${label} — válido até ${renewalDate(extended)}.`
      );
      setBannerDismissed(true);
    } catch {
      setSubNote("Não deu para renovar agora. Tente de novo.");
    } finally {
      setRenewing(false);
    }
  }

  function cancel() {
    if (!window.confirm("Cancelar o Premium? Você volta ao plano Grátis e todos os seus dados continuam salvos.")) return;
    cancelSub(user.id);
    onCancelSub();
  }

  return (
    <>
      <div id="scrollProgress" aria-hidden="true" />
      <main className="wrap" id="appMain">
        <Header />
        <QuickEntry />
        <div className="subbar">
          <span>
            {tier === "free" && (
              <>
                <strong>Plano Grátis</strong>
                {user.name ? ` • ${user.name}` : ""}
              </>
            )}
            {tier === "trial" && sub && (
              <>
                <strong>Premium — teste grátis</strong> • faltam {daysLeft(sub)}{" "}
                {daysLeft(sub) === 1 ? "dia" : "dias"}
                {user.name ? ` • ${user.name}` : ""}
              </>
            )}
            {tier === "premium" && sub && (
              <>
                <strong>Premium — {subLabel(sub)}</strong> • renova em {renewalDate(sub)}
                {user.name ? ` • ${user.name}` : ""}
              </>
            )}
          </span>
          <span className="subbar-actions">
            {tier === "free" && (
              <button className="btn small" type="button" onClick={openUpgrade}>
                Assinar Premium
              </button>
            )}
            {tier === "trial" && (
              <button className="btn small" type="button" onClick={openUpgrade}>
                Assinar Premium
              </button>
            )}
            {tier === "premium" && (
              <button className="btn small" type="button" onClick={renew} disabled={renewing}>
                {renewing ? "Renovando..." : "Renovar Premium"}
              </button>
            )}
            {tier !== "free" && (
              <button className="btn secondary small" type="button" onClick={cancel}>
                Cancelar Premium
              </button>
            )}
            <button className="btn secondary small" type="button" onClick={onLogout}>
              Sair
            </button>
          </span>
        </div>
        {subNote && (
          <p className="subbar-note" role="status">
            {subNote}
          </p>
        )}
        {showRenewBanner && sub && (
          <div className="renew-banner" role="status">
            <p>
              {tier === "trial" ? (
                <>
                  Seu <strong>teste grátis do Premium</strong> termina em {left}{" "}
                  {left === 1 ? "dia" : "dias"} ({renewalDate(sub)}). Assine para manter modo
                  casal, Nome limpo e o resto — no Pix, boleto ou cartão.
                </>
              ) : (
                <>
                  Seu <strong>Premium</strong> renova em {left} {left === 1 ? "dia" : "dias"} (
                  {renewalDate(sub)}). Renove em um toque para não perder os recursos.
                </>
              )}
            </p>
            {tier === "trial" ? (
              <button className="btn small" type="button" onClick={openUpgrade}>
                Assinar Premium
              </button>
            ) : (
              <button className="btn small" type="button" onClick={renew} disabled={renewing}>
                {renewing ? "Renovando..." : "Renovar agora"}
              </button>
            )}
            <button
              className="dismiss"
              type="button"
              onClick={dismissBanner}
              aria-label="Dispensar lembrete"
            >
              ×
            </button>
          </div>
        )}
        <div className="bill-alert" id="billAlert" role="alert" hidden />
        <nav className="tabs" aria-label="Seções" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={activeTab === tab.id ? "active" : ""}
              onClick={() => chooseTab(tab.id)}
            >
              {tab.label}
              {(tab.id === "nome-limpo" || tab.id === "casal") && !premium ? " 🔒" : ""}
            </button>
          ))}
        </nav>
        {activeTab !== "inicio" && (
          <div className="back-bar">
            <button className="btn secondary small" type="button" onClick={() => chooseTab("inicio")}>
              ← Início
            </button>
            <strong>{TABS.find((t) => t.id === activeTab)?.label}</strong>
          </div>
        )}
        <div className="area-pane" hidden={activeTab !== "inicio"}>
          <Inicio premium={premium} onOpen={(id) => chooseTab(id as TabId)} />
        </div>
        <div className="area-pane" hidden={activeTab !== "meu-mes"}>
          <MeuMes premium={premium} onUpgrade={openUpgrade} />
        </div>
        <div className="area-pane" hidden={activeTab !== "lancamentos"}>
          <Lancamentos premium={premium} onUpgrade={openUpgrade} />
        </div>
        <div className="area-pane" hidden={activeTab !== "boletos"}>
          <Boletos />
        </div>
        <div className="area-pane" hidden={activeTab !== "casal"}>
          <Casal premium={premium} onUpgrade={openUpgrade} />
        </div>
        <div className="area-pane" hidden={activeTab !== "categorias"}>
          <Categorias />
        </div>
        <div className="area-pane" hidden={activeTab !== "metas"}>
          <Metas />
        </div>
        <div className="area-pane" hidden={activeTab !== "nome-limpo"}>
          <NomeLimpo premium={premium} onUpgrade={openUpgrade} />
        </div>
        <div className="area-pane" hidden={activeTab !== "simulador"}>
          <Simulador />
        </div>
        <div className="area-pane" hidden={activeTab !== "exportar"}>
          <Exportar />
        </div>
      </main>
      <Modals />
      {!showPaywall && (
        <>
          <button className="fab" type="button" id="fabLaunch" aria-label="Lançar gasto ou receita">
            <span className="fab-plus" aria-hidden="true">+</span> Lançar
          </button>
          <div className="sheet-back" id="quickSheet" hidden role="dialog" aria-modal="true" aria-labelledby="sheetTitle">
            <div className="sheet">
              <h2 id="sheetTitle">Lançamento rápido</h2>
              <p className="sheet-sub">Valor, descrição e pronto — entra com a data de hoje.</p>
              <form id="fabForm">
                <div className="seg" role="group" aria-label="Tipo de lançamento">
                  <button type="button" id="fabTypeGasto" aria-pressed="true">Gasto</button>
                  <button type="button" id="fabTypeReceita" aria-pressed="false">Receita extra</button>
                </div>
                <div className="field">
                  <label htmlFor="fabDesc">Descrição</label>
                  <input id="fabDesc" required maxLength={80} placeholder="Ex.: mercado, gasolina, bico" />
                </div>
                <div className="field">
                  <label htmlFor="fabValue">Valor (R$)</label>
                  <input id="fabValue" type="number" min="0.01" step="0.01" inputMode="decimal" required placeholder="0,00" />
                </div>
                <div className="quick-chips" aria-label="Somar valor rápido">
                  <span>Somar:</span>
                  <button type="button" className="chip-btn" data-add-value="10" data-add-target="fabValue">+10</button>
                  <button type="button" className="chip-btn" data-add-value="20" data-add-target="fabValue">+20</button>
                  <button type="button" className="chip-btn" data-add-value="50" data-add-target="fabValue">+50</button>
                </div>
                <div className="field" id="fabCatWrap">
                  <label htmlFor="fabCat">Categoria</label>
                  <select id="fabCat" />
                </div>
                <div className="field" id="fabWhoWrap" hidden>
                  <label htmlFor="fabWho">Quem lançou</label>
                  <select id="fabWho" defaultValue="Eu">
                    <option value="Eu">Eu</option>
                  </select>
                </div>
                <button className="btn" type="submit" id="fabSubmit">Adicionar gasto</button>
                <button className="btn secondary" type="button" id="sheetClose">Cancelar</button>
              </form>
            </div>
          </div>
        </>
      )}
      {showPaywall && (
        <Paywall
          user={user}
          onClose={() => setShowPaywall(false)}
          onSubscribed={(s) => {
            onSubscribed(s);
            setShowPaywall(false);
          }}
        />
      )}
    </>
  );
}
