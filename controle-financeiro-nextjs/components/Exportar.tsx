export default function Exportar() {
  return (
    <>
    <section id="exportar">
      <div className="sec-head">
        <div>
          <h2>Baixar planilha do Excel</h2>
          <p>Os lançamentos ficam salvos neste navegador e voltam quando você reabrir a página. Baixe a planilha (.xlsx) para guardar uma cópia de segurança com resumo, lançamentos, boletos, contas, dívidas, categorias e metas — abre no Excel e no Google Planilhas, e os totais já vêm com fórmula. Se preferir, baixe o CSV ou copie um resumo para mandar para alguém.</p>
        </div>
      </div>
      <div className="toolbar">
        <button className="btn js-download-excel" type="button">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3v12" />
            <path d="m6.5 10.5 5.5 5.5 5.5-5.5" />
            <path d="M4 20h16" />
          </svg>
          Baixar planilha do Excel (.xlsx)
        </button>
        <button className="btn secondary" type="button" id="downloadCsv">Baixar CSV</button>
        <button className="btn secondary" type="button" id="copySummary">Copiar resumo do mês</button>
        <button className="btn danger" type="button" id="clearAll">Apagar tudo e recomeçar</button>
      </div>
    </section>
    <footer>Feito para organizar o mês: renda − economia − gastos − contas a pagar = o que sobra livre. Confira sempre os valores reais das suas contas antes de pagar.</footer>
    </>
  );
}
