"use client";

import { useEffect, useState } from "react";
import InstallButton from "./InstallButton";

export const THEME_KEY = "controle-financeiro-tema";

// Botão de tema claro/escuro: a escolha fica salva neste navegador e
// vence a preferência do sistema (data-theme no <html> + variáveis CSS).
function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    const saved = document.documentElement.dataset.theme;
    if (saved === "dark" || saved === "light") {
      setDark(saved === "dark");
    } else {
      setDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
    }
  }, []);

  function toggle() {
    const next = !(dark ?? false);
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try {
      window.localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // Sem localStorage o tema vale só nesta visita.
    }
  }

  return (
    <button
      className="btn secondary small theme-btn"
      type="button"
      onClick={toggle}
      aria-pressed={dark === true}
      aria-label={dark ? "Usar tema claro" : "Usar tema escuro"}
      title={dark ? "Tema claro" : "Tema escuro"}
    >
      {dark ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />
        </svg>
      )}
      {dark ? "Claro" : "Escuro"}
    </button>
  );
}

export default function Header() {
  return (
    <>
    <div className="quick-bar">
      <div className="brand">
        <img className="brand-logo" src="/logo-moeda-ouro.png" alt="Logotipo: moeda de ouro com símbolo de dólar" width="256" height="256" />
        <span className="brand-name">
          Controle Financeiro{' '}
          <span>Premium</span>
        </span>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <ThemeToggle />
        <InstallButton />
        <button className="btn secondary small" type="button" id="quickToggle" aria-expanded="false">Entrada rápida</button>
      </div>
    </div>
    </>
  );
}
