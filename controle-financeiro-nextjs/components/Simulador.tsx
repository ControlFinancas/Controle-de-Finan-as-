export default function Simulador() {
  return (
    <>
    <section id="simulador">
      <div className="sec-head">
        <div>
          <h2>Simulador: guardar rende quanto?</h2>
          <p>Compare aplicações de renda fixa com o valor que você guarda. As taxas são de referência e editáveis — confira as atuais no seu banco antes de investir. CDB e Tesouro têm imposto de renda sobre o rendimento; LCI/LCA são isentas para pessoa física.</p>
        </div>
      </div>
      <div className="card">
        <div className="row2" style={{gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))"}}>
          <div className="field">
            <label htmlFor="simInitial">Valor inicial (R$)</label>
            <input id="simInitial" type="number" min="0" step="0.01" inputMode="decimal" defaultValue="100" />
          </div>
          <div className="field">
            <label htmlFor="simMonthly">Aporte por mês (R$)</label>
            <input id="simMonthly" type="number" min="0" step="0.01" inputMode="decimal" defaultValue="100" />
          </div>
          <div className="field">
            <label htmlFor="simMonths">Por quantos meses</label>
            <input id="simMonths" type="number" min="1" max="600" step="1" defaultValue="12" />
          </div>
          <div className="field">
            <label htmlFor="simCdi">CDI ao ano (%)</label>
            <input id="simCdi" type="number" min="0" step="0.01" inputMode="decimal" defaultValue="13.65" />
          </div>
          <div className="field">
            <label htmlFor="simSelic">Selic ao ano (%)</label>
            <input id="simSelic" type="number" min="0" step="0.01" inputMode="decimal" defaultValue="13.75" />
          </div>
        </div>
        <div style={{overflowX: "auto", marginTop: "16px"}}>
          <table aria-label="Comparação de aplicações">
            <thead>
              <tr>
                <th>Aplicação</th>
                <th>Taxa ao ano</th>
                <th>Total investido</th>
                <th>Rendimento líquido</th>
                <th>Valor final</th>
              </tr>
            </thead>
            <tbody id="simBody" />
          </table>
        </div>
        <p style={{color: "var(--muted)", fontSize: "13px", lineHeight: "1.55", marginTop: "12px"}}>Simulação simplificada, sem taxas de custódia ou administração. Poupança estimada a 0,5% ao mês, sem TR. Não é recomendação de investimento — e quitar dívida cara costuma render mais que qualquer aplicação.</p>
      </div>
    </section>
    </>
  );
}
