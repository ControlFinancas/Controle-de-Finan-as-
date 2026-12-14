import { PLANS, TRIAL_DAYS, type PlanId } from "./plans";

export type Sub = {
  plan: PlanId | "trial";
  startedAt: string;
  expiresAt: string;
};

const KEY = "controle-financeiro-assinaturas-v1";

function loadAll(): Record<string, Sub> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

function saveAll(all: Record<string, Sub>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {}
}

export function loadSub(accountId: string): Sub | null {
  const sub = loadAll()[accountId];
  if (!sub) return null;
  if (new Date(sub.expiresAt).getTime() <= Date.now()) return null;
  return sub;
}

export function saveSub(accountId: string, sub: Sub) {
  const all = loadAll();
  all[accountId] = sub;
  saveAll(all);
}

export function cancelSub(accountId: string) {
  // Não apaga o registro: marca como vencido. Assim o plano volta ao Grátis
  // e o teste grátis já usado não é oferecido de novo.
  const all = loadAll();
  if (all[accountId]) {
    all[accountId] = { ...all[accountId], expiresAt: new Date(Date.now() - 1000).toISOString() };
    saveAll(all);
  }
}

function makeSub(plan: PlanId | "trial", days: number): Sub {
  const now = Date.now();
  return {
    plan,
    startedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + days * 24 * 60 * 60 * 1000).toISOString(),
  };
}

export function createSub(plan: PlanId): Sub {
  return makeSub(plan, PLANS[plan].days);
}

export function trialSub(): Sub {
  return makeSub("trial", TRIAL_DAYS);
}

// Renovação em um toque: soma o período do plano a partir do vencimento
// atual (se ainda não venceu, a pessoa não perde os dias que já pagou).
export function extendSub(sub: Sub, plan: PlanId): Sub {
  const base = Math.max(Date.now(), new Date(sub.expiresAt).getTime());
  return {
    plan,
    startedAt: sub.startedAt,
    expiresAt: new Date(base + PLANS[plan].days * 24 * 60 * 60 * 1000).toISOString(),
  };
}

export function subLabel(sub: Sub): string {
  if (sub.plan === "trial") return "Teste grátis";
  return sub.plan === "anual" ? "Plano Anual" : "Plano Mensal";
}

export function renewalDate(sub: Sub): string {
  return new Date(sub.expiresAt).toLocaleDateString("pt-BR");
}

// ---------- freemium: plano grátis x Premium ----------
// Sem assinatura ativa (ou com trial/assinatura vencidos) a pessoa usa o
// plano Grátis, com todos os dados preservados. Trial e planos pagos
// liberam o Premium completo.
export type Tier = "free" | "trial" | "premium";

export function tierOf(sub: Sub | null): Tier {
  if (!sub) return "free";
  if (new Date(sub.expiresAt).getTime() <= Date.now()) return "free";
  return sub.plan === "trial" ? "trial" : "premium";
}

export function hasPremium(sub: Sub | null): boolean {
  return tierOf(sub) !== "free";
}

export function daysLeft(sub: Sub | null): number {
  if (!sub) return 0;
  return Math.max(0, Math.ceil((new Date(sub.expiresAt).getTime() - Date.now()) / 86400000));
}

// O teste grátis é uma vez por conta: se já houve um trial (mesmo vencido),
// o botão de trial some e fica só a assinatura.
export function hasUsedTrial(accountId: string): boolean {
  const sub = loadAll()[accountId];
  return !!sub && sub.plan === "trial";
}
