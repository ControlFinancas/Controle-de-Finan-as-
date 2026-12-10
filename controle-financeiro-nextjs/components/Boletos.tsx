export default function Boletos() {
  return (
    <>
    <section id="boletos">
      <div className="sec-head">
        <div>
          <h2>Boletos, contas e dívidas</h2>
          <p>Cadastre o que você deve — boleto, conta da casa ou pessoa para quem está devendo. O valor a pagar já é descontado do “pode gastar hoje”. Quando pagar, confirme e ele vira gasto lançado, sem contar duas vezes.</p>
        </div>
      </div>
      <div className="stats three" id="billStats">
        <div className="stat">
          <span className="stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="16" rx="2.5" />
              <path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
          </span>
          <div className="k">Total a pagar</div>
          <div className="v amber" id="billPendingTotal">R$ 0,00</div>
          <div className="s" id="billPendingCount">nenhuma conta pendente</div>
        </div>
        <div className="stat">
          <span className="stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 4 2.8 20h18.4Z" />
              <path d="M12 10v4.5" />
              <circle cx="12" cy="17.4" r=".6" />
            </svg>
          </span>
          <div className="k">Vencido</div>
          <div className="v red" id="billOverdueTotal">R$ 0,00</div>
          <div className="s" id="billOverdueCount">nada vencido</div>
        </div>
        <div className="stat">
          <span className="stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <polyline points="8 12.5 11 15.5 16 9" />
            </svg>
          </span>
          <div className="k">Pago no mês</div>
          <div className="v green" id="billPaidTotal">R$ 0,00</div>
          <div className="s" id="billPaidCount">nenhum pagamento confirmado</div>
        </div>
      </div>
      <div className="grid2">
        <div className="card">
          <form id="billForm">
            <div className="seg three" role="group" aria-label="Tipo de conta">
              <button type="button" data-billtype="Boleto" aria-pressed="true">Boleto</button>
              <button type="button" data-billtype="Conta" aria-pressed="false">Conta</button>
              <button type="button" data-billtype="Pessoa" aria-pressed="false">Pessoa</button>
            </div>
            <div className="field">
              <label htmlFor="billName" id="billNameLabel">Nome do boleto</label>
              <input id="billName" required maxLength={80} placeholder="Ex.: cartão de crédito, aluguel, João" />
            </div>
            <div className="row2">
              <div className="field">
                <label htmlFor="billValue">Valor da conta (R$)</label>
                <input id="billValue" type="number" min="0.01" step="0.01" inputMode="decimal" required placeholder="0,00" />
              </div>
              <div className="field">
                <label htmlFor="billDue">Vencimento</label>
                <input id="billDue" type="date" required />
              </div>
            </div>
            <div className="field">
              <label htmlFor="billCat">Categoria</label>
              <select id="billCat" />
            </div>
            <button className="btn" type="submit" id="billSubmit">Adicionar boleto</button>
            <button className="btn secondary" type="button" id="billCancelEdit" hidden>Cancelar edição</button>
          </form>
        </div>
        <div>
          <div className="filters" role="group" aria-label="Filtrar contas">
            <button type="button" data-billfilter="pendentes" aria-pressed="true">Pendentes</button>
            <button type="button" data-billfilter="pagas" aria-pressed="false">Pagas</button>
            <button type="button" data-billfilter="todas" aria-pressed="false">Todas</button>
          </div>
          <div className="list" id="billList" />
        </div>
      </div>
    </section>
    </>
  );
}
