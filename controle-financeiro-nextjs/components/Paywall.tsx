"use client";

import { useEffect, useState } from "react";
import { PLANS, TRIAL_DAYS, formatBRL, type PlanId } from "../lib/plans";
import { trialSub, saveSub, hasUsedTrial, type Sub } from "../lib/subscription";
import { PAYMENT_METHODS, startCheckout, type PaymentMethod } from "../lib/checkout";
import type { User } from "../lib/auth";

export default function Paywall({
  user,
  onSubscribed,
  onClose,
}: {
  user: User;
  onSubscribed: (s: Sub) => void;
  onClose: () => void;
}) {
  const [plan, setPlan] = useState<PlanId>("anual");
  const [showCheckout, setShowCheckout] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("pix");
  const [rememberedMethod, setRememberedMethod] = useState(false);

  // Lembra a última forma de pagamento escolhida neste navegador.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("controle-financeiro-metodo-pagamento");
      if (saved === "pix" || saved === "cartao" || saved === "boleto") {
        setMethod(saved);
        setRememberedMethod(true);
      }
    } catch {}
  }, []);

  function chooseMethod(m: PaymentMethod) {
    setMethod(m);
    setError("");
    try {
      window.localStorage.setItem("controle-financeiro-metodo-pagamento", m);
    } catch {}
  }
  const [copied, setCopied] = useState(false);
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function startTrial() {
    const sub = trialSub();
    saveSub(user.id, sub);
    onSubscribed(sub);
  }

  async function confirmPayment(e: React.FormEvent) {
    e.preventDefault();
    if (method === "cartao") {
      if (cardNumber.replace(/\D/g, "").length < 15) {
        setError("Confira o número do cartão.");
        return;
      }
      if (!cardName.trim() || cardExp.replace(/\D/g, "").length < 4 || cardCvc.replace(/\D/g, "").length < 3) {
        setError("Confira os dados do cartão.");
        return;
      }
    }
    setError("");
    setBusy(true);
    try {
      // Ponto único de integração: hoje simula, depois chama a Stripe
      // (veja lib/checkout.ts). A assinatura só entra após a confirmação.
      const result = await startCheckout(plan, method);
      saveSub(user.id, result.sub);
      onSubscribed(result.sub);
    } catch {
      setError("Não deu para confirmar agora. Tente de novo.");
      setBusy(false);
    }
  }

  function copyPixCode() {
    const code = "00020126SIMULACAO-PIX-COPIA-E-COLA-CONTROLE-FINANCEIRO";
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).then(
        () => setCopied(true),
        () => setCopied(false)
      );
    }
  }

  const selected = PLANS[plan];
  const trialUsed = hasUsedTrial(user.id);

  return (
    <div className="paywall-back" role="dialog" aria-modal="true" aria-label="Assinar Premium">
      <div className="paywall-modal">
        <header className="landing-top">
          <span className="brand">
            <img src="/logo-moeda-ouro.png" alt="Moeda de ouro" className="logo" />
            Controle Financeiro <b>Premium</b>
          </span>
          <button className="btn secondary small" type="button" onClick={onClose}>
            Voltar ao app
          </button>
        </header>

        <section className="hero landing-hero">
          <div className="label">Olá{user.name ? `, ${user.name}` : ""} — você está no plano Grátis</div>
          <h1>
            Destrave o <span className="hl">Premium</span>
          </h1>
          <p className="explain">
            Modo casal, plano Nome limpo para quitar dívidas, sobreviver até o salário, resumo
            semanal no WhatsApp, foto do recibo e lançamento pelo WhatsApp.
            {trialUsed
              ? " Seu teste grátis já foi usado — assine para continuar com tudo."
              : ` Comece com ${TRIAL_DAYS} dias grátis, sem cartão.`}
          </p>
        </section>

      <section>
        <div className="plan-cards">
          {(Object.keys(PLANS) as PlanId[]).map((id) => (
            <div
              key={id}
              className={"card plan-card" + (PLANS[id].best ? " best" : "") + (plan === id ? " selected" : "")}
              role="button"
              tabIndex={0}
              aria-pressed={plan === id}
              onClick={() => setPlan(id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setPlan(id);
              }}
            >
              {PLANS[id].best && <span className="plan-badge">Melhor valor</span>}
              <h3>{PLANS[id].label}</h3>
              <div className="plan-price">
                {formatBRL(PLANS[id].price)}
                <span>{id === "mensal" ? "/mês" : "/ano"}</span>
              </div>
              <p>
                {formatBRL(PLANS[id].perMonth)} por mês. {PLANS[id].tagline}.
              </p>
            </div>
          ))}
        </div>

        <div className="paywall-cta">
          <button className="btn" type="button" onClick={() => setShowCheckout(true)} disabled={busy}>
            Assinar {selected.label} — {formatBRL(selected.price)}
            {selected.id === "anual" ? "/ano" : "/mês"}
          </button>
          {!trialUsed && (
            <button className="btn secondary" type="button" onClick={startTrial} disabled={busy}>
              Testar {TRIAL_DAYS} dias grátis
            </button>
          )}
        </div>
        <p className="pay-trust">
          Pague no Pix, no boleto ou no cartão. Pagamento processado pela Stripe — seus dados de
          cartão não passam pelo app.
        </p>

        {showCheckout && (
          <form className="card pay-card" onSubmit={confirmPayment}>
            <h3>Pagamento</h3>
            <p className="pay-note">
              Pagamento simulado — nenhum valor é cobrado aqui. Para cobrar de verdade, conecte o
              Stripe (Pix, boleto e cartão) ou o Mercado Pago (veja o README).
            </p>

            {rememberedMethod && (
              <p className="pay-note">Usando sua última forma de pagamento — troque se quiser.</p>
            )}
            <div className="pay-methods" role="radiogroup" aria-label="Forma de pagamento">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={method === m.id}
                  className={"pay-method" + (method === m.id ? " selected" : "")}
                  onClick={() => chooseMethod(m.id)}
                >
                  {m.badge && <span className="pay-method-badge">{m.badge}</span>}
                  <strong>{m.label}</strong>
                  <span>{m.hint}</span>
                </button>
              ))}
            </div>

            {method === "pix" && (
              <div className="pay-method-area">
                <div className="pix-qr" aria-hidden="true">
                  <span>QR Code do Pix</span>
                  <small>simulação — não escaneie</small>
                </div>
                <p className="pay-note">
                  Na versão de verdade, o QR Code real é gerado pela Stripe nesta tela e a
                  aprovação é na hora: pagou, o Premium libera.
                </p>
                <div className="field">
                  <label htmlFor="pixCode">Pix copia e cola (simulação)</label>
                  <div className="code-row">
                    <input
                      id="pixCode"
                      readOnly
                      value="00020126SIMULACAO-PIX-COPIA-E-COLA-CONTROLE-FINANCEIRO"
                    />
                    <button className="btn secondary small" type="button" onClick={copyPixCode}>
                      {copied ? "Copiado!" : "Copiar"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {method === "boleto" && (
              <div className="pay-method-area">
                <div className="field">
                  <label htmlFor="boletoLine">Linha digitável (simulação)</label>
                  <input
                    id="boletoLine"
                    className="code-input"
                    readOnly
                    value="23793.38128 60000.000003 00000.000400 1 00000000009990"
                  />
                </div>
                <p className="pay-note">
                  Na versão de verdade, o boleto real é gerado pela Stripe. Ele compensa em 1-2
                  dias úteis e o Premium ativa assim que o pagamento é confirmado — sem precisar
                  avisar ninguém.
                </p>
              </div>
            )}

            {method === "cartao" && (
              <>
            <div className="field">
              <label htmlFor="cardName">Nome no cartão</label>
              <input
                id="cardName"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                placeholder="Como está no cartão"
                autoComplete="cc-name"
              />
            </div>
            <div className="field">
              <label htmlFor="cardNumber">Número do cartão</label>
              <input
                id="cardNumber"
                inputMode="numeric"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="0000 0000 0000 0000"
                autoComplete="cc-number"
              />
            </div>
            <div className="row2">
              <div className="field">
                <label htmlFor="cardExp">Validade</label>
                <input
                  id="cardExp"
                  inputMode="numeric"
                  value={cardExp}
                  onChange={(e) => setCardExp(e.target.value)}
                  placeholder="MM/AA"
                  autoComplete="cc-exp"
                />
              </div>
              <div className="field">
                <label htmlFor="cardCvc">CVC</label>
                <input
                  id="cardCvc"
                  inputMode="numeric"
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                  placeholder="123"
                  autoComplete="cc-csc"
                />
              </div>
            </div>
              </>
            )}
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}
            <button className="btn" type="submit" disabled={busy}>
              {busy
                ? "Confirmando..."
                : method === "pix"
                  ? `Já paguei o Pix — ${formatBRL(selected.price)} (simulação)`
                  : method === "boleto"
                    ? `Emitir boleto — ${formatBRL(selected.price)} (simulação)`
                    : `Confirmar assinatura — ${formatBRL(selected.price)}`}
            </button>
            <p className="pay-trust">
              🔒 Pagamento processado pela Stripe. Seus dados de cartão não passam pelo app.
            </p>
          </form>
        )}
      </section>

        <footer>
          Cancele quando quiser: você volta ao plano Grátis e todos os seus dados continuam salvos.
        </footer>
      </div>
    </div>
  );
}
