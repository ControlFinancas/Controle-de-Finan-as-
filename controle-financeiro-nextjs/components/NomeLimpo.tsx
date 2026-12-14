import Locked from "./Locked";

export default function NomeLimpo({ premium, onUpgrade }: { premium: boolean; onUpgrade: () => void }) {
  return (
    <section id="nome-limpo">
      <div className="sec-head">
        <div>
          <h2>Nome limpo</h2>
<p>Quanto paga por mês, a ordem de quitação e a data para ficar livre.</p>
        </div>
      </div>
      <Locked premium={premium} onUpgrade={onUpgrade} title="Plano Nome limpo" benefit="Diga quanto consegue pagar por mês e veja a ordem de quitação e a data estimada para ficar livre das dívidas.">
      <div className="grid2">
        <div className="card">
          <h3>Seu plano de quitação</h3>
          <div className="field" style={{ marginTop: "12px" }}>
            <label htmlFor="debtMonthlyInput">Quanto consigo pagar por mês (R$)</label>
            <input
              type="number"
              id="debtMonthlyInput"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="Ex.: 200"
            />
            <div className="hint">
              Sem juros no cálculo: é uma estimativa simples para você enxergar o caminho. Confira
              sempre o valor real de cada dívida antes de pagar.
            </div>
          </div>
          <div id="debtPlanSummary" className="plan-summary" />
        </div>
        <div>
          <div className="list" id="debtPlanList" />
        </div>
      </div>
      </Locked>
    </section>
  );
}
