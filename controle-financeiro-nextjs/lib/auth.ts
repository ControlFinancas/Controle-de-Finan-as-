import { firebaseConfigured, firebaseSignUp, firebaseSignIn, firebaseRefresh } from "./firebase";

export type User = {
  id: string;
  login: string;
  name: string;
  provider: "local" | "firebase";
  idToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: number;
};

export type LoginKind = "email" | "telefone" | "cpf";

const ACCOUNTS_KEY = "controle-financeiro-contas-v1";
const PROFILES_KEY = "controle-financeiro-perfis-v1";
const SESSION_KEY = "controle-financeiro-sessao-v1";

type LocalAccount = { id: string; login: string; name: string; passHash: string; createdAt: string };
type Session = { userId: string; login: string; name: string; provider: "local" | "firebase"; idToken?: string; refreshToken?: string; tokenExpiresAt?: number };

export function validCPF(digits: string): boolean {
  if (!/^\d{11}$/.test(digits)) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;
  const calc = (base: string, factor: number) => {
    let sum = 0;
    for (let i = 0; i < base.length; i++) sum += parseInt(base[i], 10) * (factor - i);
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return (
    calc(digits.slice(0, 9), 10) === parseInt(digits[9], 10) &&
    calc(digits.slice(0, 10), 11) === parseInt(digits[10], 10)
  );
}

export function normalizeLogin(raw: string, kind: LoginKind): string {
  const v = raw.trim().toLowerCase();
  if (kind === "email") return v;
  const digits = v.replace(/\D/g, "");
  return kind + ":" + digits;
}

export function loginLabel(login: string): string {
  if (login.startsWith("tel:")) return "Telefone " + login.slice(4);
  if (login.startsWith("cpf:")) return "CPF " + login.slice(4);
  return login;
}

// E-mail interno usado no Firebase para telefone/CPF (o Firebase só
// aceita e-mail/senha; o login que a pessoa vê continua sendo o dela).
function internalEmail(login: string): string {
  if (login.includes("@")) return login;
  return login.replace(":", "-") + "@controlefinanceiro.app";
}

async function hashPassword(password: string): Promise<string> {
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    let h = 0;
    for (let i = 0; i < password.length; i++) h = (h * 31 + password.charCodeAt(i)) >>> 0;
    return "simples-" + h.toString(16);
  }
}

function loadAccounts(): LocalAccount[] {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveAccounts(list: LocalAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
  } catch {}
}

function loadProfiles(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(PROFILES_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveProfile(uid: string, name: string) {
  try {
    const all = loadProfiles();
    all[uid] = name;
    localStorage.setItem(PROFILES_KEY, JSON.stringify(all));
  } catch {}
}

function saveSession(user: User) {
  try {
    const s: Session = {
      userId: user.id,
      login: user.login,
      name: user.name,
      provider: user.provider,
      idToken: user.idToken,
      refreshToken: user.refreshToken,
      tokenExpiresAt: user.tokenExpiresAt,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  } catch {}
}

export function getSession(): User | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (!s || !s.userId) return null;
    return { id: s.userId, login: s.login, name: s.name, provider: s.provider, idToken: s.idToken, refreshToken: s.refreshToken, tokenExpiresAt: s.tokenExpiresAt };
  } catch {
    return null;
  }
}

export function signOut() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
}

export async function signUp(login: string, name: string, password: string): Promise<User> {
  if (password.length < 6) throw new Error("A senha precisa ter pelo menos 6 caracteres.");
  const cleanName = name.trim();
  if (!cleanName) throw new Error("Informe seu nome.");
  if (firebaseConfigured()) {
    const r = await firebaseSignUp(internalEmail(login), password);
    const user: User = { id: r.localId, login, name: cleanName, provider: "firebase", idToken: r.idToken, refreshToken: r.refreshToken, tokenExpiresAt: r.expiresAt };
    saveProfile(r.localId, cleanName);
    saveSession(user);
    return user;
  }
  const list = loadAccounts();
  if (list.some((a) => a.login === login)) throw new Error("Já existe uma conta com esse login. Tente entrar.");
  const account: LocalAccount = {
    id: "u" + Date.now().toString(36),
    login,
    name: cleanName,
    passHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  list.push(account);
  saveAccounts(list);
  const user: User = { id: account.id, login, name: account.name, provider: "local" };
  saveSession(user);
  return user;
}

export async function signIn(login: string, password: string): Promise<User> {
  if (firebaseConfigured()) {
    const r = await firebaseSignIn(internalEmail(login), password);
    const name = loadProfiles()[r.localId] || "";
    const user: User = { id: r.localId, login, name, provider: "firebase", idToken: r.idToken, refreshToken: r.refreshToken, tokenExpiresAt: r.expiresAt };
    saveSession(user);
    return user;
  }
  const list = loadAccounts();
  const account = list.find((a) => a.login === login);
  if (!account) throw new Error("Conta não encontrada. Confira o login ou crie uma conta.");
  const hash = await hashPassword(password);
  if (hash !== account.passHash) throw new Error("Senha incorreta.");
  const user: User = { id: account.id, login, name: account.name, provider: "local" };
  saveSession(user);
  return user;
}

// Devolve um idToken válido, renovando com o refreshToken quando o atual
// está vencido (ou perto de vencer). Sessões antigas, sem refreshToken,
// devolvem o token guardado — se ele já venceu, a sincronização falha e
// a pessoa precisa entrar de novo uma vez.
let refreshInFlight: Promise<string> | null = null;
export async function getValidIdToken(user: User): Promise<string> {
  if (!user.idToken) throw new Error("Sessão sem token.");
  if (!user.refreshToken) return user.idToken;
  if (user.tokenExpiresAt && user.tokenExpiresAt > Date.now() + 60_000) return user.idToken;
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const r = await firebaseRefresh(user.refreshToken as string);
      user.idToken = r.idToken;
      user.refreshToken = r.refreshToken;
      user.tokenExpiresAt = r.expiresAt;
      saveSession(user);
      return r.idToken;
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}
