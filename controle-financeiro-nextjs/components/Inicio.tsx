// Tela inicial limpa: hero "Pode gastar hoje" + faixa-resumo curta +
// grade de categorias grandes para tocar e entrar em cada área do app.
// Os blocos secundários (salário, semana, casal, WhatsApp) moram nas
// suas próprias áreas — aqui é só o essencial e o menu visual.

type Area = {
  id: string;
  title: string;
  sub: string;
  premium?: boolean;
  grad: string;
  icon: React.ReactNode;
};

const AREAS: Area[] = [
  {
    id: "meu-mes",
    title: "Meu mês",
    sub: "Renda, salário e sua semana",
    grad: "linear-gradient(135deg,#0b6b4f,#35c48d)",
    icon: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2.5" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </>
    ),
  },
  {
    id: "lancamentos",
    title: "Lançamentos",
    sub: "Gastos e receitas do dia a dia",
    grad: "linear-gradient(135deg,#1d5fa8,#4aa3e8)",
    icon: (
      <>
        <path d="M6 3h12v18l-2-1.6L14 21l-2-1.6L10 21l-2-1.6L6 21Z" />
        <path d="M9 8h6M9 12h6" />
      </>
    ),
  },
  {
    id: "boletos",
    title: "Boletos e dívidas",
    sub: "Contas, vencimentos e alertas",
    grad: "linear-gradient(135deg,#b7791f,#f0b84a)",
    icon: (
      <>
        <path d="M4 5v14M8 5v14M11 5v14M15 5v14M17.5 5v14M20 5v14" />
      </>
    ),
  },
  {
    id: "nome-limpo",
    title: "Nome limpo",
    sub: "Plano para quitar as dívidas",
    premium: true,
    grad: "linear-gradient(135deg,#6d4fc2,#9a7fe0)",
    icon: (
      <>
        <path d="M12 3l7 3v6c0 4.4-3 7.4-7 9-4-1.6-7-4.6-7-9V6Z" />
        <polyline points="9 12 11.2 14.2 15 10" />
      </>
    ),
  },
  {
    id: "casal",
    title: "Modo casal",
    sub: "Um orçamento só para os dois",
    premium: true,
    grad: "linear-gradient(135deg,#c2457a,#ec7fa8)",
    icon: (
      <path d="M12 20.5S4 15.6 4 9.9C4 6.9 6.2 5 8.6 5c1.4 0 2.7.7 3.4 1.8C12.7 5.7 14 5 15.4 5 17.8 5 20 6.9 20 9.9c0 5.7-8 10.6-8 10.6Z" />
    ),
  },
  {
    id: "categorias",
    title: "Categorias",
    sub: "Para onde o dinheiro vai",
    grad: "linear-gradient(135deg,#0e7c86,#3bb6c4)",
    icon: (
      <>
        <path d="M12 3a9 9 0 1 0 9 9h-9Z" />
        <path d="M14.5 2.6A9 9 0 0 1 21.4 9.5H14.5Z" />
      </>
    ),
  },
  {
    id: "metas",
    title: "Metas",
    sub: "Objetivos e quanto falta",
    grad: "linear-gradient(135deg,#c2512f,#ec8a5a)",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.2" />
      </>
    ),
  },
  {
    id: "simulador",
    title: "Simulador",
    sub: "Guardar rende quanto?",
    grad: "linear-gradient(135deg,#2e7d32,#7bc47f)",
    icon: (
      <>
        <polyline points="3 17 9 11 13 15 21 7" />
        <polyline points="15 7 21 7 21 13" />
      </>
    ),
  },
  {
    id: "exportar",
    title: "Baixar planilha",
    sub: "Excel, CSV e link dos dados",
    grad: "linear-gradient(135deg,#455a64,#7d97a5)",
    icon: (
      <>
        <path d="M12 3v12" />
        <path d="m6.5 10.5 5.5 5.5 5.5-5.5" />
        <path d="M4 20h16" />
      </>
    ),
  },
];

export default function Inicio({
  premium,
  onOpen,
}: {
  premium: boolean;
  onOpen: (id: string) => void;
}) {
  return (
    <section id="inicio" style={{ marginTop: "6px" }}>
      <div className="hero">
        <svg className="hero-chart" viewBox="0 0 320 140" aria-hidden="true">
          <path className="chart-area" d="M6 122 L58 96 L104 108 L152 66 L198 80 L246 38 L308 16 L308 140 L6 140 Z" />
          <path className="chart-line" d="M6 122 L58 96 L104 108 L152 66 L198 80 L246 38 L308 16" />
          <circle className="chart-dot" cx="58" cy="96" r="5" style={{ animationDelay: ".85s" }} />
          <circle className="chart-dot" cx="152" cy="66" r="5" style={{ animationDelay: "1.25s" }} />
          <circle className="chart-dot" cx="246" cy="38" r="5" style={{ animationDelay: "1.65s" }} />
          <circle className="chart-dot" cx="308" cy="16" r="6" style={{ animationDelay: "2s" }} />
        </svg>
        <div className="coin c1" aria-hidden="true">R$</div>
        <div className="coin c2" aria-hidden="true">R$</div>
        <div className="hero-top">
          <div>
            <div className="label" id="perDayLabel">Pode gastar hoje</div>
            <div className="big hero-big" id="perDay">R$ 0,00</div>
            <p className="explain" id="heroExplain">Preencha sua renda em “Meu mês” para ver quanto pode gastar por dia.</p>
          </div>
          <div className="monthbox">
            <label htmlFor="monthInput">Mês</label>
            <input type="month" id="monthInput" />
          </div>
        </div>
        <div className="progress" aria-hidden="true">
          <div id="budgetBar" style={{ width: "0%" }} />
        </div>
        <div className="prog-text" id="budgetText">Nenhum valor lançado ainda.</div>
      </div>

      <div className="day-summary" aria-label="Resumo do dia">
        <div>
          <div className="k">Hoje pode gastar</div>
          <div className="v"><span className="money" id="daySpendValue">R$ 0,00</span></div>
          <div className="s">sem quebrar o mês</div>
        </div>
        <div>
          <div className="k">Próxima conta</div>
          <div className="v" id="dayNextBill">Nenhuma conta pendente</div>
          <div className="s" id="dayNextBillSub">tudo em dia</div>
        </div>
        <div>
          <div className="k">Sequência</div>
          <div className="v streak-v">
            <svg className="flame off" id="dayFlame" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3c1 3-2 4.5-2 7a4.5 4.5 0 0 0 9 0c0-1.5-.5-2.5-1.2-3.8-.3 1-1 1.8-1.8 2.3C15.6 6 14 4.2 12 3Z" />
              <path d="M8.5 13.5A4.5 4.5 0 1 0 12 21a4.5 4.5 0 0 0 3.5-7.5" />
            </svg>
            <span id="dayStreakValue">0 dias</span>
          </div>
          <div className="s" id="dayStreakSub">lance algo hoje e comece a sequência</div>
        </div>
      </div>

      <div className="stats strip">
        <div className="stat">
          <div className="k">Renda</div>
          <div className="v" id="statIncome">R$ 0,00</div>
          <div className="s" id="statIncomeSub">base + extras</div>
        </div>
        <div className="stat">
          <div className="k">Já gastou</div>
          <div className="v red" id="statSpent">R$ 0,00</div>
          <div className="s">no mês</div>
        </div>
        <div className="stat">
          <div className="k">A pagar</div>
          <div className="v amber" id="statPending">R$ 0,00</div>
          <div className="s" id="statPendingSub">boletos e dívidas</div>
        </div>
        <div className="stat">
          <div className="k">Guardar</div>
          <div className="v green" id="statSave">R$ 0,00</div>
          <div className="s">meta do mês</div>
        </div>
        <div className="stat">
          <div className="k">Sobra livre</div>
          <div className="v" id="statFree">R$ 0,00</div>
          <div className="s">depois de tudo</div>
        </div>
      </div>

      <nav className="menu-grid" aria-label="Áreas do aplicativo">
        {AREAS.map((area, i) => (
          <button
            key={area.id}
            type="button"
            className="menu-tile"
            style={{ "--d": `${i * 55}ms` } as React.CSSProperties}
            onClick={() => onOpen(area.id)}
          >
            <span className="menu-icon" style={{ background: area.grad }} aria-hidden="true">
              <svg viewBox="0 0 24 24">{area.icon}</svg>
            </span>
            <span className="menu-text">
              <strong>
                {area.title}
                {area.premium && !premium && <span className="locked-badge inline">Premium</span>}
              </strong>
              <small>{area.sub}</small>
            </span>
            <span className="menu-arrow" aria-hidden="true">›</span>
          </button>
        ))}
      </nav>
    </section>
  );
}
