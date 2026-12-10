"use client";

import { useEffect, useRef } from "react";
import Header from "../components/Header";
import QuickEntry from "../components/QuickEntry";
import PageIntro from "../components/PageIntro";
import Notice from "../components/Notice";
import Resumo from "../components/Resumo";
import Lancamentos from "../components/Lancamentos";
import Boletos from "../components/Boletos";
import Categorias from "../components/Categorias";
import Metas from "../components/Metas";
import Simulador from "../components/Simulador";
import Exportar from "../components/Exportar";
import Modals from "../components/Modals";
import { initFinanceLogic } from "../lib/finance-logic";
import { initAnimations } from "../lib/animations";

export default function Page() {
  const initialized = useRef(false);

  useEffect(() => {
    // A lógica original é imperativa e registra listeners no DOM uma única
    // vez; por isso a inicialização é protegida contra execução duplicada.
    if (initialized.current) return;
    initialized.current = true;
    initFinanceLogic();
    initAnimations();
  }, []);

  return (
    <>
      <div id="scrollProgress" aria-hidden="true" />
      <main className="wrap" id="appMain">
        <Header />
        <QuickEntry />
        <PageIntro />
        <Notice />
        <Resumo />
        <Lancamentos />
        <Boletos />
        <Categorias />
        <Metas />
        <Simulador />
        <Exportar />
      </main>
      <Modals />
    </>
  );
}
