// Servidor gratuito: Firebase (plano Spark, gratuito).
// Crie o projeto em console.firebase.google.com, ative Authentication
// (E-mail/senha) e Firestore Database, e cole aqui a apiKey e o projectId
// (Configurações do projeto > Seus apps > Web).
// Sem esses dados, o app usa contas locais (só neste navegador).
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyB-UNFmNZZok7WJBCu5fexb_HpmovqHI-Y",
  projectId: "controle-financeiro-b90ff",
};

export function firebaseConfigured(): boolean {
  return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
}

export type FirebaseAuthResult = {
  localId: string;
  idToken: string;
  refreshToken: string;
  expiresAt: number; // ms epoch; o idToken do Firebase vale ~1 hora
};

// O Firebase devolve códigos crus (INVALID_LOGIN_CREDENTIALS etc.);
// aqui eles viram mensagens que a pessoa entende.
const AUTH_ERRORS: Record<string, string> = {
  INVALID_LOGIN_CREDENTIALS:
    "E-mail ou senha incorretos. Se ainda não tem conta, crie uma.",
  EMAIL_NOT_FOUND: "Conta não encontrada. Confira o login ou crie uma conta.",
  INVALID_PASSWORD: "Senha incorreta. Tente de novo.",
  EMAIL_EXISTS: "Já existe uma conta com esse login. Tente entrar.",
  WEAK_PASSWORD: "A senha precisa ter pelo menos 6 caracteres.",
  INVALID_EMAIL: "Esse e-mail não parece válido. Confira e tente de novo.",
  MISSING_PASSWORD: "Informe a senha.",
  USER_DISABLED: "Esta conta foi desativada.",
  TOO_MANY_ATTEMPTS_TRY_LATER:
    "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.",
  OPERATION_NOT_ALLOWED: "Login por e-mail/senha não está ativado no servidor.",
  TOKEN_EXPIRED: "Sua sessão expirou. Entre de novo.",
  INVALID_REFRESH_TOKEN: "Sua sessão expirou. Entre de novo.",
  USER_NOT_FOUND: "Conta não encontrada. Confira o login ou crie uma conta.",
};

export function friendlyAuthError(code: string): string {
  const key = String(code || "").split(" :")[0].trim();
  return AUTH_ERRORS[key] || "Não foi possível continuar. Tente de novo.";
}

async function identityToolkit(path: string, body: Record<string, unknown>) {
  let res: Response;
  try {
    res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:${path}?key=${FIREBASE_CONFIG.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );
  } catch {
    throw new Error("Sem conexão com a internet. Verifique e tente de novo.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data && data.error && data.error.message) || "";
    throw new Error(friendlyAuthError(String(msg)));
  }
  return data;
}

function toAuthResult(d: Record<string, unknown>): FirebaseAuthResult {
  const expiresIn = parseInt(String(d.expiresIn || "3600"), 10) || 3600;
  return {
    localId: String(d.localId || ""),
    idToken: String(d.idToken || ""),
    refreshToken: String(d.refreshToken || ""),
    expiresAt: Date.now() + expiresIn * 1000,
  };
}

export async function firebaseSignUp(email: string, password: string): Promise<FirebaseAuthResult> {
  const d = await identityToolkit("signUp", { email, password, returnSecureToken: true });
  return toAuthResult(d);
}

export async function firebaseSignIn(email: string, password: string): Promise<FirebaseAuthResult> {
  const d = await identityToolkit("signInWithPassword", { email, password, returnSecureToken: true });
  return toAuthResult(d);
}

// Renova o idToken (que expira em ~1h) usando o refreshToken guardado na
// sessão. Sem isso, a sincronização morria em silêncio 1h depois do login.
export async function firebaseRefresh(
  refreshToken: string
): Promise<{ idToken: string; refreshToken: string; expiresAt: number }> {
  let res: Response;
  try {
    res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE_CONFIG.apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
    });
  } catch {
    throw new Error("Sem conexão com a internet.");
  }
  const d = await res.json().catch(() => ({}));
  if (!res.ok || !d.id_token) {
    const msg = (d && d.error && d.error.message) || "";
    throw new Error(friendlyAuthError(String(msg)));
  }
  const expiresIn = parseInt(String(d.expires_in || "3600"), 10) || 3600;
  return {
    idToken: String(d.id_token),
    refreshToken: String(d.refresh_token || refreshToken),
    expiresAt: Date.now() + expiresIn * 1000,
  };
}

export async function firebaseGetData(uid: string, idToken: string): Promise<string | null> {
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/users/${uid}`,
    { headers: { Authorization: `Bearer ${idToken}` } }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Não foi possível carregar seus dados da nuvem.");
  const d = await res.json();
  return (d.fields && d.fields.state && d.fields.state.stringValue) || null;
}

export async function firebaseSetData(uid: string, idToken: string, json: string): Promise<void> {
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/users/${uid}`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${idToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { state: { stringValue: json } } }),
    }
  );
  if (!res.ok) throw new Error("Não foi possível salvar na nuvem.");
}
