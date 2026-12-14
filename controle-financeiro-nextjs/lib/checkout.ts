// ============================================================
// PONTO ÚNICO DE INTEGRAÇÃO DO PAGAMENTO (Pix, boleto, cartão)
//
// Hoje isto é uma SIMULAÇÃO: nenhum valor é cobrado, nenhuma chave
// existe e nenhuma chamada de rede é feita. A tela do paywall já está
// pronta com o seletor de método; quando a conta Stripe estiver
// criada, é SÓ este arquivo (mais as rotas de servidor) que muda.
//
// TODO (Stripe de verdade, quando Gustavo criar a conta):
// 1. Criar a rota de servidor POST /api/checkout: recebe { plan, method }
//    e cria uma Checkout Session na Stripe com a chave secreta
//    (STRIPE_SECRET_KEY nas variáveis de ambiente do Vercel, nunca aqui):
//      mode: "subscription",
//      line_items: [{ price: PRICE_IDS[plan], quantity: 1 }],
//      payment_method_types: [method === "cartao" ? "card" : method],
//      // "pix" e "boleto" são os nomes que a Stripe usa no Brasil.
//      success_url / cancel_url de volta para o site.
//    A rota devolve a URL da sessão e o navegador redireciona para a
//    página da Stripe — é lá que aparecem o QR Code real do Pix, a
//    linha digitável real do boleto e o formulário de cartão.
//    (Dados de cartão nunca passam por este app.)
// 2. Criar o webhook POST /api/webhook (STRIPE_WEBHOOK_SECRET) e só
//    liberar o Premium quando a Stripe confirmar:
//      - checkout.session.completed (cartão e Pix aprovado na hora)
//      - checkout.session.async_payment_succeeded (boleto/Pix que
//        confirma depois — boleto compensa em 1-2 dias úteis)
//      - checkout.session.async_payment_failed (não liberar)
//    A ativação passa a ser gravada no servidor/Firebase, não mais
//    só no localStorage via saveSub().
// 3. Ligar Pix e Boleto no painel da Stripe (Settings → Payments →
//    Payment methods), com a conta brasileira e preços em BRL.
//    Passo a passo em your_files/passo-a-passo-stripe-site-app.md.
// ============================================================

import type { PlanId } from "./plans";
import { createSub, type Sub } from "./subscription";

export type PaymentMethod = "pix" | "cartao" | "boleto";

export const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  hint: string;
  badge?: string;
}[] = [
  { id: "pix", label: "Pix", hint: "Aprovação na hora", badge: "Recomendado" },
  { id: "cartao", label: "Cartão de crédito", hint: "Renova sozinho" },
  { id: "boleto", label: "Boleto", hint: "Compensa em 1-2 dias úteis" },
];

export type CheckoutResult = {
  status: "simulated";
  method: PaymentMethod;
  sub: Sub;
};

// Inicia o pagamento do plano pelo método escolhido.
// SIMULAÇÃO: espera um instante (como uma chamada de rede faria) e
// devolve a assinatura como se o pagamento tivesse sido confirmado.
// Na versão real, esta função chama POST /api/checkout e redireciona
// para a Stripe; a assinatura só é liberada pelo webhook (ver TODO).
export async function startCheckout(
  plan: PlanId,
  method: PaymentMethod
): Promise<CheckoutResult> {
  await new Promise((r) => setTimeout(r, 600));
  return { status: "simulated", method, sub: createSub(plan) };
}
