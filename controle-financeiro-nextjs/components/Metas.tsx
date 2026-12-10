export default function Metas() {
  return (
    <>
    <section id="metas">
      <div className="sec-head">
        <div>
          <h2>Metas</h2>
          <p>Um objetivo, um valor e um prazo. A página mostra quanto falta e quanto guardar por mês para chegar lá.</p>
        </div>
      </div>
      <div className="grid2">
        <div className="card">
          <form id="goalForm">
            <div className="field">
              <label htmlFor="goalName">Nome da meta</label>
              <input id="goalName" required maxLength={80} placeholder="Ex.: reserva de emergência, moto, viagem" />
            </div>
            <div className="row2">
              <div className="field">
                <label htmlFor="goalTarget">Valor da meta (R$)</label>
                <input id="goalTarget" type="number" min="0.01" step="0.01" inputMode="decimal" required placeholder="0,00" />
              </div>
              <div className="field">
                <label htmlFor="goalSaved">Já guardado (R$)</label>
                <input id="goalSaved" type="number" min="0" step="0.01" inputMode="decimal" placeholder="0,00" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="goalDeadline">Prazo</label>
              <input id="goalDeadline" type="date" />
            </div>
            <button className="btn" type="submit" id="goalSubmit">Adicionar meta</button>
            <button className="btn secondary" type="button" id="goalCancelEdit" hidden>Cancelar edição</button>
          </form>
        </div>
        <div className="list" id="goalList" />
      </div>
    </section>
    </>
  );
}
