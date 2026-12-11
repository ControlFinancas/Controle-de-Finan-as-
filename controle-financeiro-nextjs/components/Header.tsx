import InstallButton from "./InstallButton";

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
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <InstallButton />
        <button className="btn secondary small" type="button" id="quickToggle" aria-expanded="false">Entrada rápida</button>
      </div>
    </div>
    </>
  );
}
