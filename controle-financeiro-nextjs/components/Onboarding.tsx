"use client";

import { useState } from "react";
import type { User } from "../lib/auth";

// Boas-vindas rápidas: 3 passos (renda → dia do salário → guardar) só na
// primeira conta, com opção de pular. Grava na mesma chave de dados do app,
// então a tela inicial já abre com o "pode gastar hoje" calculado.
const STEPS = [
  {
    title: "Quanto você ganha por mês?",
    sub: "Sua renda principal. É com ela que calculamos quanto pode gastar por dia.",
    label: "Renda mensal (R$)",
    placeholder: "Ex.: 2500",
  },
  {
    title: "Que dia o salário cai?",
    sub: "Usamos para mostrar quantos dias faltam e quanto dá para gastar até lá.",
    label: "Dia do mês (1 a 31)",
    placeholder: "Ex.: 5",
  },
  {
    title: "Quanto quer guardar por mês?",
    sub: "Esse valor é reservado antes do cálculo — você gasta o resto sem culpa.",
    label: "Guardar por mês (R$)",
    placeholder: "Ex.: 300",
  },
] as const;

export function needsOnboarding(userId: string): boolean {
  try {
    const raw = window.localStorage.getItem(`controle-financeiro-v1:${userId}`);
    if (!raw) return true;
    const d = JSON.parse(raw);
    if (d && (d.onboarded === true || (typeof d.income === "number" && d.income > 0))) return false;
    return true;
  } catch {
    return true;
  }
}

export default function Onboarding({
  user,
  onDone,
}: {
  user: User;
  onDone: () => void;
}) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<string[]>(["", "", ""]);

  function finish(skipAll: boolean) {
    const num = (v: string) => {
      const n = parseFloat(String(v).replace(",", "."));
      return isFinite(n) && n > 0 ? n : 0;
    };
    const paydayRaw = parseInt(values[1], 10);
    try {
      const key = `controle-financeiro-v1:${user.id}`;
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(window.localStorage.getItem(key) || "{}") || {};
      } catch {}
      if (!skipAll) {
        if (num(values[0]) > 0) data.income = num(values[0]);
        if (paydayRaw >= 1 && paydayRaw <= 31) data.payday = paydayRaw;
        if (num(values[2]) > 0) data.save = num(values[2]);
      }
      data.onboarded = true;
      data.updatedAt = Date.now();
      window.localStorage.setItem(key, JSON.stringify(data));
      // Termina sempre na tela inicial, com o hero já calculado.
      window.localStorage.setItem("controle-financeiro-aba", "inicio");
      window.history.replaceState(null, "", "#inicio");
    } catch {}
    onDone();
  }

  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <div className="onboard-back" role="dialog" aria-modal="true" aria-label="Boas-vindas">
      <div className="onboard-card">
        <img src="/logo-moeda-ouro.png" alt="Moeda de ouro" className="logo" />
        <div className="onboard-progress" aria-hidden="true">
          <div style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
        <div className="onboard-step-label">
          Passo {step + 1} de {STEPS.length}
          {user.name ? ` · bem-vindo(a), ${user.name}` : ""}
        </div>
        <h2>{current.title}</h2>
        <p className="onboard-sub">{current.sub}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (last) finish(false);
            else setStep(step + 1);
          }}
        >
          <div className="onboard-field">
            <label htmlFor="onboardInput">{current.label}</label>
            <input
              id="onboardInput"
              type="number"
              min={step === 1 ? 1 : 0}
              max={step === 1 ? 31 : undefined}
              step={step === 1 ? 1 : "0.01"}
              inputMode={step === 1 ? "numeric" : "decimal"}
              placeholder={current.placeholder}
              value={values[step]}
              autoFocus
              onChange={(e) => {
                const next = [...values];
                next[step] = e.target.value;
                setValues(next);
              }}
            />
          </div>
          <div className="onboard-actions">
            {step > 0 && (
              <button className="btn secondary" type="button" onClick={() => setStep(step - 1)}>
                Voltar
              </button>
            )}
            <button className="btn" type="submit">
              {last ? "Começar a usar" : "Continuar"}
            </button>
          </div>
        </form>
        <div className="onboard-skip">
          <button type="button" onClick={() => finish(step === 0)}>
            {step === 0 ? "Pular e preencher depois" : "Pular o resto"}
          </button>
        </div>
      </div>
    </div>
  );
}
