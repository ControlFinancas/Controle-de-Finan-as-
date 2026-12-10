export default function Header() {
  return (
    <>
    <div className="quick-bar">
      <div className="brand">
        <img className="brand-logo" src="/logo-moeda-ouro.png" alt="Logotipo: moeda de ouro com símbolo de dólar" width="256" height="256" />
        <span className="brand-name">
          Controle Financeiro{' '}
          <span>Público</span>
        </span>
      </div>
      <button className="btn secondary small" type="button" id="quickToggle" aria-expanded="false">Entrada rápida</button>
    </div>
    </>
  );
}
