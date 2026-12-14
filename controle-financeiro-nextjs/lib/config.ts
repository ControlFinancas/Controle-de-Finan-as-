// ============================================================
// CONFIGURAÇÃO — edite aqui
// ============================================================
// Endereço público do site (SEO, canonical, Open Graph e JSON-LD).
// TROQUE pelo domínio final quando publicar a versão paga — de
// preferência um domínio próprio (ex.: "https://controlefinanceiro.com.br").
// Ao trocar, atualize também public/robots.txt e public/sitemap.xml.
export const SITE_URL = "https://controlefinancas-publico.vercel.app";

// Número do bot do WhatsApp (só dígitos, com DDI 55 + DDD).
// Exemplo: "5511999999999". Troque pelo número real do bot
// quando ele estiver no ar (veja o README, seção Bot do WhatsApp).
export const WHATSAPP_BOT_NUMBER = "5500000000000";

export function whatsappBotLink(texto = "oi"): string {
  return `https://wa.me/${WHATSAPP_BOT_NUMBER}?text=${encodeURIComponent(texto)}`;
}
