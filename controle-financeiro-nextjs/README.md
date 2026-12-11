# Controle Financeiro Público — Next.js

Versão em **Next.js (App Router + TypeScript)** da página pública do Controle Financeiro, convertida a partir do arquivo HTML estático original (`controle-financeiro-publico.html`), sem mudar o visual nem as funções.

A página abre direto, sem login: informe a renda e quanto quer guardar no mês, lance gastos e receitas, cadastre boletos, contas e pessoas para quem está devendo (com confirmação de pagamento), defina limites por categoria, crie metas e simule quanto o dinheiro guardado rende em renda fixa. Tudo é calculado automaticamente. Os lançamentos ficam salvos neste navegador e voltam quando você reabrir a página — use o botão **“Baixar planilha do Excel (.xlsx)”** para guardar uma cópia com resumo, lançamentos, boletos, categorias, metas e simulador.

## Como rodar

Pré-requisito: Node.js 18 ou superior.

```bash
npm install
npm run dev
```

Depois abra http://localhost:3000 no navegador.

Para gerar a versão de produção e rodar:

```bash
npm run build
npm start
```

## Deploy na Vercel

1. Suba este projeto para um repositório no GitHub (ou GitLab/Bitbucket).
2. Em [vercel.com](https://vercel.com), clique em **Add New → Project** e importe o repositório.
3. A Vercel detecta o Next.js sozinha (o comando de build é `npm run build`). Não é preciso configurar variável de ambiente.
4. Clique em **Deploy** e use o endereço gerado (ex.: `https://controle-financeiro-nextjs.vercel.app`).

Também dá para publicar direto do computador com a CLI da Vercel:

```bash
npx vercel
```

## Estrutura

```
app/
  layout.tsx      # HTML base, metadados, favicon e fontes (Archivo / IBM Plex Mono)
  page.tsx        # Página principal (Client Component) — monta as seções e
                  # inicializa a lógica no navegador após a montagem
  globals.css     # Todos os estilos originais, extraídos do <style> do HTML
components/
  Header.tsx      # Topo com o logotipo da moeda de ouro + "Entrada rápida"
  QuickEntry.tsx  # Painel "Diga sua conta ou gasto" (entrada rápida por texto)
  PageIntro.tsx   # Título "Seu mês, sem complicação" e apresentação
  Notice.tsx      # Aviso "Versão pública" com botão de baixar o Excel
  Resumo.tsx      # Ticker, abas de navegação e seção Resumo (renda, saldo, etc.)
  Lancamentos.tsx # Seção Lançamentos (gastos e receitas)
  Boletos.tsx     # Seção Boletos, contas e dívidas (com confirmar pagamento)
  Categorias.tsx  # Seção "Para onde o dinheiro vai" (limites por categoria)
  Metas.tsx       # Seção Metas
  Simulador.tsx   # Seção Simulador de renda fixa
  Exportar.tsx    # Seção "Baixar planilha do Excel" + rodapé
  Modals.tsx      # Modais de confirmar pagamento / apagar tudo + toast
lib/
  finance-logic.ts  # Lógica original: cálculos, lançamentos, boletos, metas,
                    # simulador e geração do .xlsx/.csv no navegador
  animations.ts     # Animações originais: barra de rolagem, seção ativa,
                    # entrada dos elementos e confetes
public/
  logo-moeda-ouro.png  # Logotipo da moeda de ouro (também é o favicon)
```

## Observações

- **Os dados não são salvos**: como na versão pública original, cada pessoa que abre a página começa com uma cópia vazia e os lançamentos existem só naquela aba. Não há banco de dados nem login nesta versão.
- **Sem Tailwind**: o HTML original não usava Tailwind; os estilos foram preservados como CSS puro em `app/globals.css`.
- A lógica em `lib/` é a original da página estática, executada no navegador via `useEffect` em `app/page.tsx`. O `reactStrictMode` está desligado em `next.config.js` de propósito: a lógica registra listeners no DOM uma única vez, e o modo estrito os executaria duas vezes em desenvolvimento.

## Virar aplicativo (Android e iOS) com Capacitor

O projeto já vem pronto para virar aplicativo nativo com o Capacitor:
o site (pasta `out/`) é empacotado dentro do app. Os dados continuam
salvos no navegador do celular (localStorage), como na versão web.

### 1. Depois de mudar o site

```bash
npm install
npm run build
npx cap sync
```

### 2. Gerar o aplicativo Android (.aab para a Play Store)

No Windows, instale o Android Studio, abra a pasta `android/` nele e
use Build > Generate Signed App Bundle. Depois suba o `.aab` no
Google Play Console (conta de desenvolvedor: US$ 25, pagamento único).

### 3. Gerar o aplicativo iOS (App Store)

Precisa de um Mac com Xcode: abra `ios/App/App.xcodeproj`, configure
a assinatura com sua conta Apple Developer (US$ 99/ano) e faça o
Archive para subir no App Store Connect.

### Identidade do app

- Nome: Controle Financeiro
- ID: `com.gustavo.controlefinanceiro` (em `capacitor.config.ts`;
  mude antes da primeira publicação, se quiser outro)
- Ícone e tela de abertura: gerados da moeda de ouro em `assets/`
  (`npx @capacitor/assets generate` para regenerar após trocar as imagens)

## Instalar como aplicativo grátis (PWA, sem loja)

O site já é um PWA: dá para instalar no celular direto do navegador,
de graça, sem pagar Play Store nem App Store. Depois de publicar no
Vercel, no celular:

- **Android (Chrome):** abra o link, toque nos 3 pontinhos e em
  "Instalar aplicativo" (ou "Adicionar à tela inicial"). O ícone da
  moeda de ouro aparece na tela inicial e o app abre em tela cheia.
- **iPhone (Safari):** abra o link, toque em Compartilhar e em
  "Adicionar à Tela de Início".

Os arquivos que fazem isso funcionar são `public/manifest.json`,
`public/sw.js` e os ícones `public/icon-192.png` / `public/icon-512.png`.

## Botão "Instalar app"

O topo do site tem um botão "Instalar app" (`components/InstallButton.tsx`):
no Chrome, Edge, Brave e Opera ele abre o convite de instalação do
sistema; no Safari e no Firefox ele mostra o passo a passo daquele
navegador. O Firefox no computador não permite instalar aplicativos da
web (limitação do próprio Firefox) — nesse caso o botão explica e
indica abrir o site no Chrome ou Edge.
