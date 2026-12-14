import Locked from "./Locked";

// Área "Modo casal" (Premium): parceiro(a), totais por pessoa e convite.
export default function Casal({ premium, onUpgrade }: { premium: boolean; onUpgrade: () => void }) {
  return (
    <section id="casal">
      <div className="sec-head">
        <div>
          <h2>Modo casal</h2>
          <p>Um orçamento só para os dois.</p>
        </div>
      </div>
      <Locked premium={premium} onUpgrade={onUpgrade} title="Modo casal" benefit="Um orçamento só para os dois, com o nome de quem lançou cada gasto e convite para o parceiro(a).">
        <div className="card">
          <h3>Quem divide o mês com você</h3>
          <p className="card-sub">Cada lançamento pode dizer quem lançou — você ou seu parceiro(a).</p>
          <div className="field" style={{ marginTop: "12px" }}>
            <label htmlFor="partnerNameInput">Nome do parceiro ou da parceira</label>
            <input id="partnerNameInput" maxLength={30} placeholder="Ex.: Natália" />
          </div>
          <div id="coupleTotals" className="plan-summary" />
          <button className="btn secondary" type="button" id="invitePartner" style={{ marginTop: "12px" }}>
            Convidar parceiro(a) — copiar link
          </button>
          <p className="hint" style={{ marginTop: "10px" }}>
            O link leva seus dados atuais para o outro celular. Para os dois verem tudo ao vivo, ao
            mesmo tempo, é preciso ativar o servidor gratuito (Firebase) — veja o README.
          </p>
        </div>
      </Locked>
    </section>
  );
}
