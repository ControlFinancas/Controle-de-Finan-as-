'use client';

import { useEffect, useRef, useState } from 'react';

// Evento do navegador que permite abrir o convite de instalação do PWA.
// Não existe na lib padrão do TypeScript, por isso o tipo é declarado aqui.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function jaInstalado(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(display-mode: standalone)').matches) return true;
  return (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function detectarNavegador(): 'firefox' | 'safari-mac' | 'safari-ios' | 'chromium' | 'outro' {
  const ua = navigator.userAgent;
  if (/Firefox/i.test(ua)) return 'firefox';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'safari-ios';
  if (/Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Brave/i.test(ua)) return 'safari-mac';
  if (/Chrome|Chromium|Edg|OPR|Brave/i.test(ua)) return 'chromium';
  return 'outro';
}

// Botão "Instalar app" no topo do site.
// - Chrome, Edge, Brave e Opera (PC e Android): abre o convite de instalação.
// - Safari e Firefox: mostra o passo a passo daquele navegador.
// - Firefox no PC não permite instalar aplicativos da web (limitação do
//   próprio Firefox); nesses casos o botão explica e indica o Chrome/Edge.
export default function InstallButton() {
  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null);
  const [instalado, setInstalado] = useState(false);
  const [podeInstalar, setPodeInstalar] = useState(false);
  const [ajudaAberta, setAjudaAberta] = useState(false);
  const [navegador, setNavegador] = useState<'firefox' | 'safari-mac' | 'safari-ios' | 'chromium' | 'outro'>('outro');

  useEffect(() => {
    if (jaInstalado()) {
      setInstalado(true);
      return;
    }
    setNavegador(detectarNavegador());

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPrompt.current = e as BeforeInstallPromptEvent;
      setPodeInstalar(true);
    };
    const onInstalled = () => {
      setInstalado(true);
      setPodeInstalar(false);
      deferredPrompt.current = null;
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function instalar() {
    const prompt = deferredPrompt.current;
    if (prompt) {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstalado(true);
        setPodeInstalar(false);
        deferredPrompt.current = null;
      }
      return;
    }
    setAjudaAberta(true);
  }

  if (instalado) return null;

  const passos: Record<string, string[]> = {
    chromium: [
      'Clique no menu do navegador (os três pontinhos no canto superior).',
      'Toque em "Instalar Controle Financeiro" ou "Instalar aplicativo".',
      'Confirme em "Instalar". Pronto, o ícone aparece na tela inicial / área de trabalho.',
    ],
    'safari-mac': [
      'No Safari, abra o menu "Arquivo" no topo da tela.',
      'Clique em "Adicionar ao Dock".',
      'O app Controle Financeiro aparece no Dock do Mac, como um aplicativo.',
    ],
    'safari-ios': [
      'Toque no botão Compartilhar (o quadrado com a seta para cima).',
      'Role e toque em "Adicionar à Tela de Início".',
      'Toque em "Adicionar". O ícone da moeda de ouro aparece na tela inicial.',
    ],
    firefox: [
      'O Firefox no computador não permite instalar aplicativos da web. Isso é uma limitação do próprio Firefox, não do site.',
      'Para instalar, abra este mesmo link no Google Chrome, Microsoft Edge ou Brave e toque em "Instalar app".',
      'No celular Android, o Firefox também não instala: use o Chrome.',
    ],
    outro: [
      'Procure no menu do navegador a opção "Instalar aplicativo" ou "Adicionar à tela inicial".',
      'Se não aparecer, abra este mesmo link no Google Chrome, Microsoft Edge ou Brave.',
    ],
  };

  return (
    <>
      <button className="btn secondary small" type="button" onClick={instalar}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 6 }}>
          <path d="M12 3v12" />
          <path d="m6 11 6 6 6-6" />
          <path d="M4 21h16" />
        </svg>
        Instalar app
      </button>
      {ajudaAberta && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Como instalar o aplicativo"
          onClick={() => setAjudaAberta(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#fff', color: '#122019', borderRadius: 16, maxWidth: 420, width: '100%', padding: 22, boxShadow: '0 18px 50px rgba(0,0,0,0.35)' }}
          >
            <h2 style={{ margin: '0 0 4px', fontSize: 19 }}>Instalar o aplicativo</h2>
            <p style={{ margin: '0 0 14px', fontSize: 14, opacity: 0.75 }}>
              Grátis, sem loja e sem pagar nada. Siga os passos do seu navegador:
            </p>
            <ol style={{ margin: '0 0 16px', paddingLeft: 20, fontSize: 15, lineHeight: 1.55 }}>
              {passos[navegador].map((passo, i) => (
                <li key={i} style={{ marginBottom: 8 }}>{passo}</li>
              ))}
            </ol>
            <button
              className="btn secondary small"
              type="button"
              onClick={() => setAjudaAberta(false)}
              style={{ width: '100%', padding: '10px 0', textAlign: 'center' }}
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}
