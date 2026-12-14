"use client";

import { useState } from "react";
import {
  signIn,
  signUp,
  normalizeLogin,
  validCPF,
  type LoginKind,
  type User,
} from "../lib/auth";
import { firebaseConfigured } from "../lib/firebase";

export default function AuthForm({
  mode,
  onModeChange,
  onDone,
  onBack,
}: {
  mode: "login" | "signup";
  onModeChange: (m: "login" | "signup") => void;
  onDone: (u: User, isNew: boolean) => void;
  onBack: () => void;
}) {
  const [kind, setKind] = useState<LoginKind>("email");
  const [login, setLogin] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const placeholder =
    kind === "email" ? "voce@email.com" : kind === "telefone" ? "(11) 99999-9999" : "000.000.000-00";

  function validate(): string {
    const v = login.trim();
    if (!v) return "Informe seu login.";
    if (kind === "email" && !/^\S+@\S+\.\S+$/.test(v)) return "Informe um e-mail válido.";
    if (kind === "telefone" && !/^\d{10,11}$/.test(v.replace(/\D/g, "")))
      return "Informe o telefone com DDD (10 ou 11 dígitos).";
    if (kind === "cpf" && !validCPF(v.replace(/\D/g, ""))) return "Informe um CPF válido.";
    if (mode === "signup" && !name.trim()) return "Informe seu nome.";
    if (password.length < 6) return "A senha precisa ter pelo menos 6 caracteres.";
    return "";
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setBusy(true);
    try {
      const normalized = normalizeLogin(login, kind);
      const user =
        mode === "signup"
          ? await signUp(normalized, name, password)
          : await signIn(normalized, password);
      onDone(user, mode === "signup");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível continuar. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="wrap auth-wrap" id="appMain">
      <div className="card auth-card">
        <button className="btn secondary small" type="button" onClick={onBack}>
          ← Voltar
        </button>
        <div className="auth-head">
          <img src="/logo-moeda-ouro.png" alt="Moeda de ouro" className="logo" />
          <h2>{mode === "signup" ? "Criar conta" : "Entrar"}</h2>
          <p>
            {mode === "signup"
              ? "Sua conta guarda seus dados com segurança. Depois é só escolher o plano."
              : "Entre com o mesmo login e senha que você criou."}
          </p>
        </div>
        <form onSubmit={submit}>
          <div className="field">
            <label>Entrar com</label>
            <div className="seg" role="group" aria-label="Tipo de login">
              <button type="button" aria-pressed={kind === "email"} onClick={() => setKind("email")}>
                E-mail
              </button>
              <button type="button" aria-pressed={kind === "telefone"} onClick={() => setKind("telefone")}>
                Telefone
              </button>
              <button type="button" aria-pressed={kind === "cpf"} onClick={() => setKind("cpf")}>
                CPF
              </button>
            </div>
          </div>
          <div className="field">
            <label htmlFor="authLogin">
              {kind === "email" ? "E-mail" : kind === "telefone" ? "Telefone (com DDD)" : "CPF"}
            </label>
            <input
              id="authLogin"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder={placeholder}
              autoComplete="username"
            />
          </div>
          {mode === "signup" && (
            <div className="field">
              <label htmlFor="authName">Seu nome</label>
              <input
                id="authName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Gustavo"
                autoComplete="name"
              />
            </div>
          )}
          <div className="field">
            <label htmlFor="authPassword">Senha</label>
            <input
              id="authPassword"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
            />
          </div>
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}
          <button className="btn auth-submit" type="submit" disabled={busy}>
            {busy ? "Aguarde..." : mode === "signup" ? "Criar minha conta" : "Entrar"}
          </button>
        </form>
        <p className="auth-switch">
          {mode === "signup" ? (
            <>
              Já tem conta?{" "}
              <button type="button" onClick={() => onModeChange("login")}>
                Entrar
              </button>
            </>
          ) : (
            <>
              Não tem conta?{" "}
              <button type="button" onClick={() => onModeChange("signup")}>
                Criar conta
              </button>
            </>
          )}
        </p>
        <p className="auth-note">
          {firebaseConfigured()
            ? "Conta salva no servidor (Firebase) — vale em qualquer aparelho."
            : "Conta salva neste navegador. Para valer em qualquer aparelho, ative o servidor gratuito (Firebase) — veja o README."}
        </p>
      </div>
    </main>
  );
}
