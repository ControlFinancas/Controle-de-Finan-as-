// Planos da versão paga. Mude os valores aqui e eles mudam em todo o site.
export const TRIAL_DAYS = 7;

export const PLANS = {
  mensal: {
    id: "mensal",
    label: "Mensal",
    price: 9.9,
    days: 30,
    perMonth: 9.9,
    tagline: "Cancele quando quiser",
    best: false,
  },
  anual: {
    id: "anual",
    label: "Anual",
    price: 99.9,
    days: 365,
    perMonth: 8.33,
    tagline: "Economize R$ 18,90 por ano",
    best: true,
  },
} as const;

export type PlanId = keyof typeof PLANS;

export function formatBRL(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
