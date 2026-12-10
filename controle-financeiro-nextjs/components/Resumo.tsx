export default function Resumo() {
  return (
    <>
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        <div className="ticker-group">
          <span>RENDA</span>
          <i>•</i>
          <span>GASTOS</span>
          <i>•</i>
          <span>BOLETOS</span>
          <i>•</i>
          <span>CONTAS</span>
          <i>•</i>
          <span>DÍVIDAS</span>
          <i>•</i>
          <span>METAS</span>
          <i>•</i>
          <span>ECONOMIA</span>
          <i>•</i>
          <span>SIMULADOR</span>
          <i>•</i>
        </div>
        <div className="ticker-group">
          <span>RENDA</span>
          <i>•</i>
          <span>GASTOS</span>
          <i>•</i>
          <span>BOLETOS</span>
          <i>•</i>
          <span>CONTAS</span>
          <i>•</i>
          <span>DÍVIDAS</span>
          <i>•</i>
          <span>METAS</span>
          <i>•</i>
          <span>ECONOMIA</span>
          <i>•</i>
          <span>SIMULADOR</span>
          <i>•</i>
        </div>
      </div>
    </div>
    <nav className="tabs" aria-label="Seções">
      <a href="#resumo">Resumo</a>
      <a href="#lancamentos">Lançamentos</a>
      <a href="#boletos">Boletos e dívidas</a>
      <a href="#categorias">Categorias</a>
      <a href="#metas">Metas</a>
      <a href="#simulador">Simulador</a>
      <a href="#exportar">Baixar planilha</a>
    </nav>
    <section id="resumo" style={{marginTop: "6px"}}>
      <div className="hero">
        <svg className="hero-chart" viewBox="0 0 320 140" aria-hidden="true">
          <path className="chart-area" d="M6 122 L58 96 L104 108 L152 66 L198 80 L246 38 L308 16 L308 140 L6 140 Z" />
          <path className="chart-line" d="M6 122 L58 96 L104 108 L152 66 L198 80 L246 38 L308 16" />
          <circle className="chart-dot" cx="58" cy="96" r="5" style={{animationDelay: ".85s"}} />
          <circle className="chart-dot" cx="152" cy="66" r="5" style={{animationDelay: "1.25s"}} />
          <circle className="chart-dot" cx="246" cy="38" r="5" style={{animationDelay: "1.65s"}} />
          <circle className="chart-dot" cx="308" cy="16" r="6" style={{animationDelay: "2s"}} />
        </svg>
        <div className="coin c1" aria-hidden="true">R$</div>
        <div className="coin c2" aria-hidden="true">R$</div>
        <div className="hero-top">
          <div>
            <div className="label" id="perDayLabel">Pode gastar hoje</div>
            <div className="big" id="perDay">R$ 0,00</div>
            <p className="explain" id="heroExplain">Preencha sua renda abaixo para ver quanto pode gastar por dia sem estourar o mês.</p>
          </div>
          <div className="monthbox">
            <label htmlFor="monthInput">Mês de referência</label>
            <input type="month" id="monthInput" />
          </div>
        </div>
        <div className="progress" aria-hidden="true">
          <div id="budgetBar" style={{width: "0%"}} />
        </div>
        <div className="prog-text" id="budgetText">Nenhum valor lançado ainda.</div>
      </div>
      <div className="stats">
        <div className="stat">
          <span className="stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <polyline points="3 17 9 11 13 15 21 7" />
              <polyline points="15 7 21 7 21 13" />
            </svg>
          </span>
          <div className="k">Renda do mês</div>
          <div className="v" id="statIncome">R$ 0,00</div>
          <div className="s" id="statIncomeSub">renda base + extras</div>
        </div>
        <div className="stat">
          <span className="stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M5 8h16l-1.6 9.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.7L4.6 4.6A1 1 0 0 0 3.6 4H2" />
              <circle cx="9" cy="21" r="1" />
              <circle cx="18" cy="21" r="1" />
            </svg>
          </span>
          <div className="k">Já gastou</div>
          <div className="v red" id="statSpent">R$ 0,00</div>
          <div className="s">gastos lançados no mês</div>
        </div>
        <div className="stat">
          <span className="stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15.5 14" />
            </svg>
          </span>
          <div className="k">A pagar</div>
          <div className="v amber" id="statPending">R$ 0,00</div>
          <div className="s" id="statPendingSub">boletos, contas e dívidas</div>
        </div>
        <div className="stat">
          <span className="stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="12" cy="12" r="1.2" />
            </svg>
          </span>
          <div className="k">Guardar</div>
          <div className="v green" id="statSave">R$ 0,00</div>
          <div className="s">meta de economia do mês</div>
        </div>
        <div className="stat">
          <span className="stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="6" width="18" height="13" rx="2.5" />
              <path d="M3 10h18" />
              <circle cx="16.8" cy="15" r="1.1" />
            </svg>
          </span>
          <div className="k">Sobra livre no mês</div>
          <div className="v" id="statFree">R$ 0,00</div>
          <div className="s">depois de gastos, contas e economia</div>
        </div>
      </div>
      <div className="card" style={{marginTop: "14px"}}>
        <h3>Sua base do mês</h3>
        <p style={{color: "var(--muted)", fontSize: "14px", lineHeight: "1.5", marginBottom: "14px"}}>Estes dois valores valem para o mês inteiro e recalculam tudo automaticamente.</p>
        <div className="row2">
          <div className="field">
            <label htmlFor="incomeInput">Quanto você ganha por mês (R$)</label>
            <input type="number" id="incomeInput" min="0" step="0.01" inputMode="decimal" placeholder="Ex.: 2500" />
          </div>
          <div className="field">
            <label htmlFor="saveInput">Quanto quer guardar por mês (R$)</label>
            <input type="number" id="saveInput" min="0" step="0.01" inputMode="decimal" placeholder="Ex.: 300" />
            <div className="hint" id="saveHint">Esse valor é reservado antes de calcular o que pode gastar.</div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
