import Locked from "./Locked";
import { whatsappBotLink } from "../lib/config";

export default function Lancamentos({ premium, onUpgrade }: { premium: boolean; onUpgrade: () => void }) {
  return (
    <>
    <section id="lancamentos">
      <div className="sec-head">
        <div>
          <h2>Lançamentos</h2>
          <p>Gastos e receitas extras. Contas pagas entram aqui sozinhas.</p>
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
            <Locked premium={premium} onUpgrade={onUpgrade} title="Modo casal" benefit="Separe quem lançou cada gasto: você ou seu parceiro(a).">
            <div className="field">
              <label htmlFor="txWho">Quem lançou</label>
              <select id="txWho">
                <option value="Eu">Eu</option>
              </select>
              <div className="hint">Defina o nome do parceiro(a) na área “Modo casal”.</div>
            </div>
            </Locked>
            <div className="quick-chips" aria-label="Somar valor rápido">
              <span>Somar:</span>
              <button type="button" className="chip-btn" data-add-value="10">+10</button>
              <button type="button" className="chip-btn" data-add-value="20">+20</button>
              <button type="button" className="chip-btn" data-add-value="50">+50</button>
            </div>
            <Locked premium={premium} onUpgrade={onUpgrade} title="Foto do recibo" benefit="Tire foto da nota e o valor entra preenchido, para você só conferir.">
            <div>
              <button className="btn secondary" type="button" id="receiptBtn">
                Foto do recibo
              </button>
              <input type="file" id="receiptInput" accept="image/*" capture="environment" hidden />
              <div className="hint" id="receiptStatus">
                Tire foto da nota: o app lê o valor e preenche para você conferir antes de salvar.
              </div>
            </div>
            </Locked>
            <label className="check-row" htmlFor="txRecurring">
              <input type="checkbox" id="txRecurring" />
              <span>
                Repetir todo mês
                <small>Aluguel, assinatura, salário: entra sozinho no mesmo dia.</small>
              </span>
            </label>
            <button className="btn" type="submit" id="txSubmit">Adicionar gasto</button>
            <button className="btn secondary" type="button" id="txCancelEdit" hidden>Cancelar edição</button>
          </form>
        </div>
        <div>
          <div className="tx-tools">
            <div className="field">
              <label htmlFor="txSearch">Buscar lançamento</label>
              <input id="txSearch" type="search" placeholder="Ex.: mercado, gasolina, bico" />
            </div>
            <div className="row2">
              <div className="field">
                <label htmlFor="txFilterCat">Categoria</label>
                <select id="txFilterCat" defaultValue="">
                  <option value="">Todas as categorias</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="txFilterWho">Quem lançou</label>
                <select id="txFilterWho" defaultValue="">
                  <option value="">Todas as pessoas</option>
                  <option value="Eu">Eu</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <button className="btn secondary small" type="button" id="txFilterClear">
                Limpar busca e filtros
              </button>
              <span className="tx-filter-summary" id="txFilterSummary" hidden />
            </div>
          </div>
          <div className="list" id="txList" />
        </div>
      </div>
      <div className="card" style={{ marginTop: "14px" }}>
        <h3>Lançamentos recorrentes</h3>
        <p className="card-sub">
          O que se repete todo mês entra sozinho no dia certo — sem lançar de novo, sem duplicar.
        </p>
        <div className="list" id="recurringList" style={{ marginTop: "12px" }} />
      </div>
      <div style={{ marginTop: "14px" }}>
        <Locked premium={premium} onUpgrade={onUpgrade} title="Lançar pelo WhatsApp" benefit="Fala no WhatsApp, tá lançado: o bot entende seu gasto e devolve tudo calculado.">
          <div className="card">
            <h3>Lançar pelo WhatsApp</h3>
            <p className="card-sub">Mande “gastei 50 no mercado” e o bot devolve um link com tudo calculado.</p>
            <a className="btn btn-whats" href={whatsappBotLink("oi")} target="_blank" rel="noreferrer" style={{ marginTop: "12px" }}>
              Lançar pelo WhatsApp
            </a>
          </div>
        </Locked>
      </div>
    </section>
    </>
  );
}
