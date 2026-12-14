import Locked from "./Locked";

// Área "Meu mês": a base (renda + quanto guardar) e os blocos Premium
// de salário e semana — fora da tela inicial, para ela respirar.
export default function MeuMes({ premium, onUpgrade }: { premium: boolean; onUpgrade: () => void }) {
  return (
    <section id="meu-mes">
      <div className="sec-head">
        <div>
          <h2>Meu mês</h2>
          <p>Sua renda, o dia do salário e o resumo da semana.</p>
        </div>
      </div>

      <div className="card">
        <h3>Sua base do mês</h3>
        <p className="card-sub">Estes dois valores recalculam tudo automaticamente.</p>
        <div className="row2" style={{ marginTop: "12px" }}>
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

      <div className="card" style={{ marginTop: "14px" }}>
        <h3>Seu mês dia a dia</h3>
        <p className="card-sub">Gasto acumulado contra o ritmo ideal para fechar o mês no azul.</p>
        <div id="monthChart" style={{ marginTop: "10px" }} />
      </div>

      <div className="card" style={{ marginTop: "14px" }}>
        <h3>Conquistas</h3>
        <p className="card-sub" id="achievementsCount">0 de 5 conquistas</p>
        <div className="badges" id="achievementsList" />
      </div>

      <div className="grid2 extras-grid">
        <Locked premium={premium} onUpgrade={onUpgrade} title="Sobreviver até o salário" benefit="Quantos dias faltam para o salário e quanto dá para gastar por dia até lá, sem quebrar o mês.">
          <div className="card">
            <h3>Sobreviver até o salário</h3>
            <p className="card-sub">Dias que faltam e quanto dá para gastar por dia até lá.</p>
            <div id="paydayInfo" className="plan-summary" />
            <div className="field" style={{ marginTop: "12px" }}>
              <label htmlFor="paydayInput">Dia do mês em que você recebe</label>
              <input type="number" id="paydayInput" min="1" max="31" step="1" inputMode="numeric" placeholder="Ex.: 5" />
            </div>
          </div>
        </Locked>
        <Locked premium={premium} onUpgrade={onUpgrade} title="Resumo da semana" benefit="Seus últimos 7 dias em um olhar só — e um botão para mandar o resumo no WhatsApp.">
          <div className="card">
            <h3>Resumo da semana</h3>
            <p className="card-sub">Os últimos 7 dias em um olhar só.</p>
            <div id="weeklyInfo" className="plan-summary" />
            <a className="btn btn-whats" id="weeklyWhats" href="https://wa.me/?text=" target="_blank" rel="noreferrer" style={{ marginTop: "12px" }}>
              Mandar resumo no WhatsApp
            </a>
          </div>
        </Locked>
      </div>
    </section>
  );
}
