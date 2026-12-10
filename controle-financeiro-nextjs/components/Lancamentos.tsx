export default function Lancamentos() {
  return (
    <>
    <section id="lancamentos">
      <div className="sec-head">
        <div>
          <h2>Lançamentos</h2>
          <p>Gastos do dia a dia e receitas extras (bico, venda, reembolso). Contas pagas na seção abaixo entram aqui sozinhas.</p>
        </div>
      </div>
      <div className="grid2">
        <div className="card">
          <form id="txForm">
            <div className="seg" role="group" aria-label="Tipo de lançamento">
              <button type="button" id="txTypeGasto" aria-pressed="true">Gasto</button>
              <button type="button" id="txTypeReceita" aria-pressed="false">Receita extra</button>
            </div>
            <div className="field">
              <label htmlFor="txDesc">Descrição</label>
              <input id="txDesc" required maxLength={80} placeholder="Ex.: mercado, gasolina, bico de sábado" />
            </div>
            <div className="row2">
              <div className="field">
                <label htmlFor="txValue">Valor do lançamento (R$)</label>
                <input id="txValue" type="number" min="0.01" step="0.01" inputMode="decimal" required placeholder="0,00" />
              </div>
              <div className="field">
                <label htmlFor="txDate">Data</label>
                <input id="txDate" type="date" required />
              </div>
            </div>
            <div className="field" id="txCatWrap">
              <label htmlFor="txCat">Categoria</label>
              <select id="txCat" />
            </div>
            <button className="btn" type="submit" id="txSubmit">Adicionar gasto</button>
            <button className="btn secondary" type="button" id="txCancelEdit" hidden>Cancelar edição</button>
          </form>
        </div>
        <div>
          <div className="list" id="txList" />
        </div>
      </div>
    </section>
    </>
  );
}
