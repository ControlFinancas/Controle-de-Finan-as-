"use client";

// Recurso Premium visível, mas travado no plano Grátis: o conteúdo fica
// atrás de um vidro fosco com cadeado, benefício e chamada para assinar.
// O conteúdo continua montado (a lógica do app segue funcionando) — só não
// dá para interagir até virar Premium.
export default function Locked({
  premium,
  title,
  benefit,
  onUpgrade,
  children,
}: {
  premium: boolean;
  title: string;
  benefit: string;
  onUpgrade: () => void;
  children: React.ReactNode;
}) {
  // A estrutura é sempre a mesma (travado ou não) para os campos de dentro
  // não remontarem ao destravar — os listeners da lógica continuam valendo.
  return (
    <div className={"locked-wrap" + (premium ? " is-premium" : "")}>
      <div className={"locked-content" + (premium ? "" : " is-locked")} aria-hidden={!premium}>
        {children}
      </div>
      {!premium && (
      <div className="locked-overlay">
        <span className="locked-badge">Premium</span>
        <h3>{title}</h3>
        <p>{benefit}</p>
        <button className="btn" type="button" onClick={onUpgrade}>
          Testar 7 dias grátis
        </button>
        <button className="locked-link" type="button" onClick={onUpgrade}>
          ou assinar Premium
        </button>
      </div>
      )}
    </div>
  );
}
