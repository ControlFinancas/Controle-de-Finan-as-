export default function Notice() {
  return (
    <>
    <div className="note">
      <p>
        <strong>Versão pública:</strong>
        {' '}cada pessoa que abrir este link usa a própria cópia, começando vazia. Os lançamentos ficam só nesta aba e somem ao fechar — baixe a planilha do Excel para guardar uma cópia com tudo.
      </p>
      <button className="btn js-download-excel" type="button">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3v12" />
          <path d="m6.5 10.5 5.5 5.5 5.5-5.5" />
          <path d="M4 20h16" />
        </svg>
        Baixar planilha do Excel
      </button>
    </div>
    </>
  );
}
