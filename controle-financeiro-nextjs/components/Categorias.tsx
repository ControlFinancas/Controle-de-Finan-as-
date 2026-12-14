export default function Categorias() {
  return (
    <>
    <section id="categorias">
      <div className="sec-head">
        <div>
          <h2>Para onde o dinheiro vai</h2>
          <p>Limite por categoria e quanto já foi em cada uma.</p>
        </div>
      </div>
      <div className="card" style={{ marginBottom: "14px" }}>
        <h3>Gastos por categoria</h3>
        <p className="card-sub">A fatia de cada categoria nos gastos do mês.</p>
        <div id="catDonut" style={{ marginTop: "12px" }} />
      </div>
      <div className="card">
        <div id="catList" />
      </div>
    </section>
    </>
  );
}
