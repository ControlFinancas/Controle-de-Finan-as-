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

## Organização visual (v10)

A tela inicial (**Início**) é limpa: hero “Pode gastar hoje”, uma faixa
curta com os números do mês e uma grade de **categorias grandes com
ícone** para tocar e entrar em cada área — tudo dentro do app, sem
link externo. Áreas: **Meu mês** (renda/guardar, sobreviver até o
salário e resumo da semana), **Lançamentos** (inclui lançar pelo
WhatsApp e foto do recibo), **Boletos e dívidas**, **Nome limpo** 🔒,
**Modo casal** 🔒, **Categorias**, **Metas**, **Simulador** e
**Baixar planilha**. Cada área tem botão “← Início” e a barra de abas
continua no topo. Animações só em CSS (entrada escalonada dos cards,
transição entre áreas), respeitando `prefers-reduced-motion`. A página
inicial de vendas também foi enxugada: hero curto, 4 destaques com
ícone, privacidade em uma linha e comparação Grátis x Premium.

## Um aplicativo só: Grátis + Premium (freemium)

Não existe versão separada. A pessoa cria a conta e entra direto no
**plano Grátis**. Os recursos Premium aparecem visíveis, mas travados com
cadeado; tocar neles (ou em **Assinar Premium**) abre a tela de planos.
O teste grátis de 7 dias libera o Premium completo, uma vez por conta.
Quando o trial ou a assinatura vence — ou a pessoa cancela — ela volta ao
Grátis e **todos os dados continuam salvos**.

**Plano Grátis:** Resumo com “Pode gastar hoje” em destaque, lançamentos
(manual, entrada rápida e botões +10/+20/+50), boletos e dívidas com
alerta de vencimento, categorias, metas, simulador, planilha Excel e
link com os dados.

**Premium (Mensal R$ 9,90 / Anual R$ 99,90, trial de 7 dias):**

- **Modo casal** — nome do parceiro(a), “quem lançou” em cada lançamento,
  totais por pessoa e botão de convite (copia o link com os dados). Para
  os dois verem tudo ao vivo nos dois celulares, ative o Firebase abaixo.
- **Nome limpo** — plano de quitação das dívidas: quanto paga por mês,
  ordem (maior dívida primeiro), meses até quitar e data estimada.
- **Sobreviver até o salário** — dia do pagamento, dias que faltam e
  quanto dá para gastar por dia até lá.
- **Resumo semanal** — últimos 7 dias, maior gasto e botão para mandar
  o resumo no WhatsApp.
- **Foto do recibo** — OCR em português (tesseract.js carregado da CDN
  só quando usado; precisa de internet na primeira leitura). O valor é
  preenchido para a pessoa conferir — nunca salva sozinho.
- **Lançar pelo WhatsApp** — botão que abre a conversa com o bot.
  **Troque o número do bot em `lib/config.ts`** (`WHATSAPP_BOT_NUMBER`,
  só dígitos com DDI 55 + DDD) quando ele estiver no ar.

- **Página inicial:** `components/Landing.tsx` — como funciona, o que tem
  dentro, privacidade (“Não pedimos senha do banco”) e comparação
  Grátis x Premium.
- **Conta:** `components/AuthForm.tsx` + `lib/auth.ts` — e-mail, telefone
  ou CPF + senha (mínimo 6 caracteres; CPF validado pelos dígitos
  verificadores). Cada conta tem seus próprios dados no navegador.
- **Planos:** `lib/plans.ts` — valores e dias do trial, num arquivo só.
- **Pagamento:** `components/Paywall.tsx` — tela de upgrade (modal) com
  seletor de método **Pix** (destaque, aprovação na hora), **cartão de
  crédito** e **boleto** (compensa em 1-2 dias úteis). Hoje é
  **simulação** (QR/copia-e-cola e linha digitável de mentira, rotulados;
  nenhum valor é cobrado). O ponto único de integração é
  `lib/checkout.ts` (`startCheckout(plan, method)`, com os TODOs da
  Stripe escritos no arquivo).
- **Assinatura:** `lib/subscription.ts` — nível da conta
  (`free` / `trial` / `premium`), dias restantes do trial e registro do
  trial já usado.

## Servidor gratuito (Firebase, plano Spark)

Sem servidor, a conta só existe neste navegador. Para a conta valer em
qualquer aparelho, ative o Firebase (gratuito):

1. Abra [console.firebase.google.com](https://console.firebase.google.com)
   e crie um projeto (plano Spark, gratuito).
2. Em **Authentication > Sign-in method**, ative **E-mail/senha**.
3. Em **Firestore Database**, crie o banco (modo de produção) e crie a
   coleção `users` (pode ficar vazia).
4. Em **Configurações do projeto > Seus apps > Web**, copie a `apiKey` e
   o `projectId` e cole em `lib/firebase.ts` (`FIREBASE_CONFIG`).
5. Publique de novo no Vercel. Pronto: criar conta e entrar passam a
   usar o Firebase, e os dados sincronizam no Firestore
   (`users/<id-da-conta>`, campo `state`).

Regras do Firestore (cole em **Firestore > Regras** para cada usuário só
ver os próprios dados):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Observação honesta: login com WhatsApp não existe (nenhum provedor oferece
"entrar com WhatsApp"). O mais próximo é o login por telefone com código
SMS (Firebase Phone Auth). Login com Google ou Facebook precisa do SDK do
Firebase e de um app no Google/Meta — dá para adicionar depois; por
enquanto a conta é e-mail, telefone ou CPF + senha.

## Cobrar de verdade (Stripe / Mercado Pago)

O pagamento desta versão é simulado, mas a tela já está pronta com
**Pix, boleto e cartão** (`components/Paywall.tsx` + `lib/checkout.ts`).
Para cobrar de verdade:

- **Stripe (caminho escolhido):** crie a conta, ative **Pix** e
  **Boleto** em Settings → Payments → Payment methods (conta brasileira,
  preços em BRL) e implemente os TODOs de `lib/checkout.ts`: rota
  `POST /api/checkout` criando a Checkout Session com
  `payment_method_types` conforme o método, e webhook
  `POST /api/webhook` liberando o Premium só após a confirmação
  (`checkout.session.completed` e
  `checkout.session.async_payment_succeeded` — boleto compensa em 1-2
  dias úteis). Chaves só em variáveis de ambiente do Vercel
  (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`), nunca no código.
  Passo a passo completo em `passo-a-passo-stripe-site-app.md`.
- **Mercado Pago (alternativa):** também tem Pix, boleto e cartão; muda
  só a integração por trás de `lib/checkout.ts`.
- Em ambos, o servidor confirma o pagamento (webhook) e libera a
  assinatura — o `lib/subscription.ts` já guarda plano e vencimento por
  conta, é só trocar a origem (simulação → confirmação do provedor).
  Dados de cartão nunca passam pelo app: quem processa é o provedor.

## Bot do WhatsApp

O aplicativo aceita dados por link: quem abre um link `#dados=...` entra
com tudo já lançado e calculado (veja `lib/finance-logic.ts`,
`loadFromLink`). É esse link que o bot do WhatsApp envia. O servidor do
bot fica na pasta `bot-whatsapp/` (projeto separado) — leia o README dele.

## SEO: aparecer no Google (v11)

A página já sai com o básico de SEO pronto: título e descrição com
termos buscáveis ("controle financeiro", "sair das dívidas", "pode
gastar hoje"), palavras-chave, canonical, Open Graph/Twitter com imagem
1200×630 (`public/og-image.png`), dados estruturados JSON-LD
(SoftwareApplication com os planos Grátis/Premium), `public/robots.txt`
e `public/sitemap.xml`. A landing tem um único `<h1>` buscável e
seções em `<h2>`.

Para o Google achar e confiar de verdade, depois do deploy:

1. **Domínio próprio (recomendado):** um `.com.br` custa cerca de
   R$ 40/ano (Registro.br) e ajuda muito em confiança e busca, comparado
   ao endereço `*.vercel.app`. Conecte o domínio no Vercel
   (Project → Settings → Domains).
2. **Atualize o endereço nos 3 lugares:** constante `SITE_URL` em
   `lib/config.ts`, `public/robots.txt` e `public/sitemap.xml`.
   Depois faça um novo deploy.
3. **Google Search Console:** crie a propriedade do site em
   [search.google.com/search-console](https://search.google.com/search-console),
   confirme a posse (o Vercel facilita a verificação por DNS) e envie o
   sitemap (`https://SEU-DOMINIO/sitemap.xml`) em **Sitemaps**.
4. **Paciência:** indexação leva dias e subir no ranking leva semanas/
   meses. Compartilhar o link e ter gente usando ajuda o Google a
   entender que a página é real.

## Instalar no computador e no celular (PWA)

Além do celular (Android/iOS, seção acima), o site instala no
**computador** (Windows/Mac/Linux) pelo Chrome, Edge ou Brave: botão
**“Instalar app”** no topo (agora também na página inicial de vendas) ou
menu do navegador → “Instalar Controle Financeiro”. Abre em janela
própria, com ícone na área de trabalho/Dock, e o layout se adapta à
resolução (grade de categorias em 3 colunas no desktop, 2 no celular).
O `public/manifest.json` traz nome, descrição, idioma pt-BR, ícones
192/512 (incl. maskable) e capturas de tela para a tela de instalação.

## Lojas depois (Play Store / App Store)

Os projetos Capacitor (`android/` e `ios/`) já estão prontos — é só
gerar os pacotes quando fizer sentido (seção “Virar aplicativo” acima).
Custos das contas de desenvolvedor: **Google Play US$ 25 (único)** e
**Apple Developer US$ 99/ano** (e iOS precisa de um Mac com Xcode).
A ideia é publicar nas lojas quando a receita dos planos Premium
cobrir essas taxas; até lá, o PWA instalável cobre computador, Android
e iOS de graça.

## Retenção e hábito (v12)

Para a pessoa voltar todo dia sem cansar — tudo no plano Grátis, sem
biblioteca nova (First Load JS ~128 kB):

- **Boas-vindas rápidas**: conta nova passa por 3 passos (renda → dia do
  salário → quanto guardar), com barra de progresso e “pular”. Termina no
  Início com o “pode gastar hoje” já calculado. Quem já tem conta nunca vê.
- **Resumo do dia** no Início, abaixo do hero: quanto pode gastar hoje,
  próxima conta a vencer e a sequência de dias lançando (chama).
- **Sequência + conquistas**: dias seguidos com pelo menos um lançamento
  (recorde guardado) e 5 selos em “Meu mês” (primeiro lançamento, 7 dias
  seguidos, primeiro boleto pago, meta atingida, 30 lançamentos), com
  aviso e confetes ao desbloquear. Quem já usava o app tem as conquistas
  já merecidas marcadas sem alarde, e a sequência é deduzida dos
  lançamentos antigos.
- **Lançamentos recorrentes**: marque “Repetir todo mês” ao lançar
  (aluguel, assinatura, salário). Ao abrir o app no mês seguinte, no dia
  certo ele entra sozinho — uma vez só, sem duplicar (`lastGenerated`).
  Lista em Lançamentos para pausar/retomar/apagar; selo “recorrente” no
  lançamento. Meses pulados não são retroagidos: gera só o mês atual.
- **Gráficos leves em SVG** (sem biblioteca): donut de gastos por
  categoria em Categorias e gasto acumulado dia a dia contra o ritmo
  ideal em “Meu mês”, com estado vazio amigável.
- **Botão flutuante “+ Lançar”** em todas as áreas do app: folha rápida
  com valor, descrição, categoria, quem lançou (modo casal) e chips
  +10/+20/+50. Some quando o paywall está aberto.
- **Busca e filtro** em Lançamentos: texto, categoria (incl. receitas) e
  pessoa, com saldo do filtro; editar como antes e apagar agora pede
  confirmação.
- **Tema claro/escuro**: botão no topo, escolha salva no navegador
  (`controle-financeiro-tema`) vencendo a preferência do sistema, aplicada
  antes de pintar (sem piscar). Padrão segue o sistema; o hero verde-escuro
  fica nos dois temas.
- **Pagamento sem atrito** (ainda simulado, Stripe pendente): o paywall
  lembra a última forma de pagamento (Pix/boleto/cartão); quem é Premium
  tem **“Renovar Premium” em um toque** na barra do plano (soma o período
  ao vencimento atual, usando o método lembrado); lembrete gentil aparece
  faltando 3 dias para o trial/assinatura acabar, com botão de
  assinar/renovar e “×” para dispensar (não volta no mesmo ciclo).
