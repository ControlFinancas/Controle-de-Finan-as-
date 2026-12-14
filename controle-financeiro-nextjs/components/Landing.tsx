"use client";

import InstallButton from "./InstallButton";

// Página inicial enxuta: hero curto, 4 destaques com ícone, privacidade
// em uma linha e a comparação Grátis x Premium. Pouco texto, direto.
const FEATURES = [
  {
    title: "Pode gastar hoje",
    sub: "Um número só para organizar o dinheiro do mês, sem planilha complicada.",
    grad: "linear-gradient(135deg,#0b6b4f,#35c48d)",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v10M15 9.2c-.6-.8-1.7-1.2-3-1.2-1.9 0-3.2 1-3.2 2.4 0 3.4 6.4 1.7 6.4 4.4 0 1.4-1.4 2.4-3.2 2.4-1.4 0-2.6-.5-3.2-1.4" />
      </>
    ),
  },
  {
    title: "Boletos sem esquecer",
    sub: "Vencimento com alerta antes de atrasar.",
    grad: "linear-gradient(135deg,#b7791f,#f0b84a)",
    icon: (
      <>
        <path d="M4 5v14M8 5v14M11 5v14M15 5v14M17.5 5v14M20 5v14" />
      </>
    ),
  },
  {
    title: "Modo casal",
    sub: "Orçamento do casal: um controle só para os dois.",
    premium: true,
    grad: "linear-gradient(135deg,#c2457a,#ec7fa8)",
    icon: (
      <path d="M12 20.5S4 15.6 4 9.9C4 6.9 6.2 5 8.6 5c1.4 0 2.7.7 3.4 1.8C12.7 5.7 14 5 15.4 5 17.8 5 20 6.9 20 9.9c0 5.7-8 10.6-8 10.6Z" />
    ),
  },
  {
    title: "Nome limpo",
    sub: "Plano para sair das dívidas, mês a mês.",
    premium: true,
    grad: "linear-gradient(135deg,#6d4fc2,#9a7fe0)",
    icon: (
      <>
        <path d="M12 3l7 3v6c0 4.4-3 7.4-7 9-4-1.6-7-4.6-7-9V6Z" />
        <polyline points="9 12 11.2 14.2 15 10" />
      </>
    ),
  },
];

export default function Landing({
  onLogin,
  onSignup,
}: {
  onLogin: () => void;
  onSignup: () => void;
}) {
  return (
    <main className="wrap" id="appMain">
      <header className="landing-top">
        <span className="brand">
          <img src="/logo-moeda-ouro.png" alt="Logotipo do Controle Financeiro: moeda de ouro" className="logo" width="256" height="256" />
          Controle Financeiro <b>Premium</b>
        </span>
        <span className="landing-actions">
          <InstallButton />
          <button className="btn secondary small" type="button" onClick={onLogin}>
            Entrar
          </button>
        </span>
      </header>

      <section className="hero landing-hero">
        <div className="label">Controle financeiro grátis para começar</div>
        <h1>
          Organize o dinheiro do mês, <span className="hl">sem complicação</span>
        </h1>
        <p className="explain">
          Lance gastos e boletos, saia das dívidas e veja na hora quanto você pode gastar hoje — sozinho ou no orçamento do casal.
        </p>
        <div className="landing-cta">
          <button className="btn" type="button" onClick={onSignup}>
            Começar grátis
          </button>
          <button className="btn secondary" type="button" onClick={onLogin}>
            Já tenho conta
          </button>
        </div>
        <p className="landing-trial">Sem cartão no plano Grátis. Premium com 7 dias de teste, a partir de R$ 9,90/mês.</p>
      </section>

      <section aria-labelledby="destaques-titulo">
        <h2 id="destaques-titulo" className="landing-section-title">
          Controle financeiro para o dia a dia
        </h2>
        <div className="features features-4">
          {FEATURES.map((f, i) => (
            <div
              className="card feature feature-tile"
              key={f.title}
              style={{ "--d": `${i * 70}ms` } as React.CSSProperties}
            >
              <span className="menu-icon" style={{ background: f.grad }} aria-hidden="true">
                <svg viewBox="0 0 24 24">{f.icon}</svg>
              </span>
              <h3>
                {f.title}
                {f.premium && <span className="locked-badge inline">Premium</span>}
              </h3>
              <p>{f.sub}</p>
            </div>
          ))}
        </div>
        <p className="privacy-line">
          🔒 Não pedimos senha do banco. Seus dados são seus, separados por conta.
        </p>
      </section>

      <section>
        <div className="sec-head">
          <div>
            <h2>Grátis x Premium</h2>
            <p>Um aplicativo só: comece grátis, destrave quando fizer sentido.</p>
          </div>
        </div>
        <div className="compare">
          <div className="card plan-card">
            <h3>Grátis</h3>
            <div className="plan-price">R$ 0<span>/para sempre</span></div>
            <ul className="plan-list">
              <li>✓ “Pode gastar hoje” em destaque</li>
              <li>✓ Lançamentos e entrada rápida</li>
              <li>✓ Boletos e dívidas com alerta de vencimento</li>
              <li>✓ Categorias, metas e simulador</li>
              <li>✓ Planilha Excel e link com seus dados</li>
            </ul>
            <button className="btn secondary" type="button" onClick={onSignup}>
              Começar grátis
            </button>
          </div>
          <div className="card plan-card best">
            <span className="plan-badge">7 dias grátis</span>
            <h3>Premium</h3>
            <div className="plan-price">R$ 9,90<span>/mês</span></div>
            <p>ou R$ 99,90/ano (R$ 8,33 por mês). Pix, boleto ou cartão.</p>
            <ul className="plan-list">
              <li>✓ Tudo do Grátis</li>
              <li>🔒 Modo casal — um orçamento para os dois</li>
              <li>🔒 Nome limpo — plano para quitar dívidas</li>
              <li>🔒 Sobreviver até o salário</li>
              <li>🔒 Resumo semanal no WhatsApp</li>
              <li>🔒 Foto do recibo e lançar pelo WhatsApp</li>
            </ul>
            <button className="btn" type="button" onClick={onSignup}>
              Testar 7 dias grátis
            </button>
          </div>
        </div>
      </section>

      <footer>Confira sempre os valores reais das suas contas antes de pagar.</footer>
    </main>
  );
}
