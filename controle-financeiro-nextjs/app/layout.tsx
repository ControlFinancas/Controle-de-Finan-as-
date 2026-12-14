import type { Metadata, Viewport } from "next";
import "./globals.css";
import RegisterSW from "../components/RegisterSW";
import { SITE_URL } from "../lib/config";

const TITLE =
  "Controle Financeiro — organize seu dinheiro, saia das dívidas | Pode gastar hoje";
const DESCRIPTION =
  "Controle financeiro grátis: organize o orçamento, controle gastos e boletos, saia das dívidas e veja quanto pode gastar hoje. Premium no Pix ou cartão.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | Controle Financeiro",
  },
  description: DESCRIPTION,
  keywords: [
    "controle financeiro",
    "organizar o dinheiro",
    "orçamento mensal",
    "controle de gastos",
    "sair das dívidas",
    "nome limpo",
    "orçamento do casal",
    "pode gastar hoje",
    "boletos",
    "metas financeiras",
    "simulador de investimentos",
    "aplicativo financeiro grátis",
  ],
  authors: [{ name: "Controle Financeiro" }],
  creator: "Controle Financeiro",
  publisher: "Controle Financeiro",
  category: "finance",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "Controle Financeiro",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Controle Financeiro — moeda de ouro e quanto pode gastar hoje",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/logo-moeda-ouro.png",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "Controle Financeiro",
    statusBarStyle: "default",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: "#0e5c40",
};

// Dados estruturados para o Google entender que é um aplicativo
// financeiro com plano grátis e Premium (mensal/anual).
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Controle Financeiro",
  url: SITE_URL,
  description: DESCRIPTION,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web, Android, iOS",
  inLanguage: "pt-BR",
  offers: [
    {
      "@type": "Offer",
      name: "Grátis",
      price: "0",
      priceCurrency: "BRL",
    },
    {
      "@type": "Offer",
      name: "Premium Mensal",
      price: "9.90",
      priceCurrency: "BRL",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: "9.90",
        priceCurrency: "BRL",
        unitText: "mês",
      },
    },
    {
      "@type": "Offer",
      name: "Premium Anual",
      price: "99.90",
      priceCurrency: "BRL",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: "99.90",
        priceCurrency: "BRL",
        unitText: "ano",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('controle-financeiro-tema');" +
              "if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;}catch(e){}",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}
