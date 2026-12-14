"use client";

import { useEffect, useState } from "react";
import Landing from "../components/Landing";
import AuthForm from "../components/AuthForm";
import AppShell from "../components/AppShell";
import Onboarding, { needsOnboarding } from "../components/Onboarding";
import { getSession, signOut, type User } from "../lib/auth";
import { resetSync } from "../lib/sync";
import { loadSub, type Sub } from "../lib/subscription";

// Um aplicativo só, freemium: página inicial → conta → aplicativo no plano
// Grátis. O Premium (trial de 7 dias ou assinatura) destrava os recursos
// extras; quando vence, volta ao Grátis com todos os dados preservados.
export default function Page() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [sub, setSub] = useState<Sub | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "signup" | null>(null);
  const [onboarding, setOnboarding] = useState(false);

  useEffect(() => {
    const u = getSession();
    setUser(u);
    if (u) setSub(loadSub(u.id));
    setReady(true);
  }, []);

  function handleAuthDone(u: User, isNew: boolean) {
    // A leitura da nuvem acontece no AppShell (lib/sync.ts), comparando
    // local × nuvem sem nunca apagar dados. Aqui só abre o app.
    resetSync();
    setUser(u);
    setSub(loadSub(u.id));
    setAuthMode(null);
    // Conta nova passa pelas boas-vindas rápidas (3 passos, dá para pular).
    if (isNew && needsOnboarding(u.id)) setOnboarding(true);
  }

  function logout() {
    resetSync();
    signOut();
    setUser(null);
    setSub(null);
    setAuthMode(null);
    setOnboarding(false);
  }

  if (!ready) return null;

  if (!user) {
    if (authMode) {
      return (
        <AuthForm
          mode={authMode}
          onModeChange={setAuthMode}
          onDone={handleAuthDone}
          onBack={() => setAuthMode(null)}
        />
      );
    }
    return <Landing onLogin={() => setAuthMode("login")} onSignup={() => setAuthMode("signup")} />;
  }

  if (onboarding) {
    return <Onboarding user={user} onDone={() => setOnboarding(false)} />;
  }

  return (
    <AppShell
      user={user}
      sub={sub}
      onSubscribed={(s) => setSub(s)}
      onCancelSub={() => setSub(null)}
      onLogout={logout}
    />
  );
}
