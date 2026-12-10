export default function Modals() {
  return (
    <>
    <div className="modal-back" id="payModal" role="dialog" aria-modal="true" aria-labelledby="payTitle">
      <div className="modal">
        <h2 id="payTitle">Confirmar pagamento</h2>
        <p id="payDesc" />
        <form id="payForm">
          <div className="field">
            <label htmlFor="payDate">Data do pagamento</label>
            <input id="payDate" type="date" required />
          </div>
          <div className="actions">
            <button className="btn secondary" type="button" id="payCancel">Cancelar</button>
            <button className="btn" type="submit">Sim, paguei</button>
          </div>
        </form>
      </div>
    </div>
    <div className="modal-back" id="clearModal" role="dialog" aria-modal="true" aria-labelledby="clearTitle">
      <div className="modal">
        <h2 id="clearTitle">Apagar tudo?</h2>
        <p>Todos os lançamentos, contas e metas desta aba serão apagados. Não dá para desfazer.</p>
        <div className="actions">
          <button className="btn secondary" type="button" id="clearCancel">Cancelar</button>
          <button className="btn danger" type="button" id="clearConfirm">Apagar tudo</button>
        </div>
      </div>
    </div>
    <div className="toast" id="toast" role="status" />
    </>
  );
}
