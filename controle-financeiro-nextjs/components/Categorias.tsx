export default function Categorias() {
  return (
    <>
    <section id="categorias">
      <div className="sec-head">
        <div>
          <h2>Para onde o dinheiro vai</h2>
          <p>Gastos do mês mais contas pendentes, por categoria. Defina um limite mensal para cada uma e veja onde está estourando.</p>
        </div>
      </div>
      <div className="card">
        <div id="catList" />
      </div>
    </section>
    </>
  );
}
