// Sincronização com a nuvem (Firestore), à prova de perda de dados.
//
// Regras:
// 1. Nenhum salvamento sobe para a nuvem antes da primeira leitura da
//    nuvem nesta sessão (reconcile). Antes, abrir o app num aparelho
//    vazio e tocar em qualquer coisa apagava os dados da nuvem.
// 2. Estado vazio/padrão NUNCA sobrescreve estado com dados na nuvem,
//    mesmo que o carimbo de tempo local seja mais novo.
// 3. Fora isso, vence o updatedAt mais recente (última escrita ganha).
// 4. reconcile roda ao abrir o app, ao voltar o foco/visibilidade e ao
//    reconectar — é o que faz site e app instalado enxergarem um ao outro.
// 5. Sem internet, nada sobe nem desce; os dados ficam no aparelho e a
//    próxima reconcile bem-sucedida resolve (local mais novo sobe).
import { firebaseConfigured, firebaseGetData, firebaseSetData } from "./firebase";
import { getValidIdToken, type User } from "./auth";

type Parsed = { updatedAt: number; empty: boolean };

export function dataKey(userId: string): string {
  return `controle-financeiro-v1:${userId}`;
}

export function parseState(json: string | null): Parsed | null {
  if (!json) return null;
  try {
    const d = JSON.parse(json);
    if (!d || typeof d !== "object") return null;
    const arr = (v: unknown) => (Array.isArray(v) ? v.length : 0);
    const empty =
      !(typeof d.income === "number" && d.income > 0) &&
      !(typeof d.save === "number" && d.save > 0) &&
      !(typeof d.payday === "number" && d.payday > 0) &&
      !(typeof d.debtMonthly === "number" && d.debtMonthly > 0) &&
      !(typeof d.partnerName === "string" && d.partnerName.trim()) &&
      arr(d.txs) === 0 &&
      arr(d.bills) === 0 &&
      arr(d.goals) === 0 &&
      arr(d.recurring) === 0 &&
      !(d.limits && typeof d.limits === "object" && Object.keys(d.limits).length > 0);
    return { updatedAt: typeof d.updatedAt === "number" ? d.updatedAt : 0, empty };
  } catch {
    return null;
  }
}

function readLocal(userId: string): string | null {
  try {
    return window.localStorage.getItem(dataKey(userId));
  } catch {
    return null;
  }
}

// Estado da sincronização desta sessão (por usuário).
let reconciledFor = "";
let lastCloud: Parsed | null = null; // último estado conhecido da nuvem
let reconcileInFlight: Promise<boolean> | null = null;
let lastReconcileAt = 0;

export function resetSync() {
  reconciledFor = "";
  lastCloud = null;
  lastReconcileAt = 0;
}

async function doReconcile(user: User): Promise<boolean> {
  const token = await getValidIdToken(user);
  const cloudJson = await firebaseGetData(user.id, token);
  const cloud = parseState(cloudJson);
  const localJson = readLocal(user.id);
  const local = parseState(localJson);

  const adoptCloud = () => {
    if (!cloudJson) return;
    try {
      window.localStorage.setItem(dataKey(user.id), cloudJson);
    } catch {}
    const apply = (window as unknown as { __cfApplyCloudState?: (j: string) => void })
      .__cfApplyCloudState;
    if (apply) apply(cloudJson);
    lastCloud = cloud;
  };
  const pushLocal = async () => {
    if (!localJson) return;
    await firebaseSetData(user.id, token, localJson);
    lastCloud = local;
  };

  if (!cloud) {
    // Nuvem vazia: sobe o local se ele tiver qualquer coisa.
    if (local && (!local.empty || local.updatedAt > 0)) await pushLocal();
    else lastCloud = null;
  } else if (cloud.empty && local && !local.empty) {
    await pushLocal();
  } else if (!cloud.empty && (!local || local.empty)) {
    // Regra 2: local vazio nunca apaga nuvem com dados.
    adoptCloud();
  } else if (local && local.updatedAt > cloud.updatedAt) {
    await pushLocal();
  } else if (!local || cloud.updatedAt > local.updatedAt) {
    adoptCloud();
  } else {
    lastCloud = cloud; // iguais: nada a fazer
  }

  reconciledFor = user.id;
  lastReconcileAt = Date.now();
  return true;
}

// Lê a nuvem e resolve local × nuvem. Retorna false se não deu (offline,
// token vencido sem refresh etc.) — nesse caso nada foi sobrescrito.
export function reconcile(user: User, force = false): Promise<boolean> {
  if (!firebaseConfigured() || user.provider !== "firebase" || !user.idToken) {
    return Promise.resolve(false);
  }
  if (reconcileInFlight) return reconcileInFlight;
  if (!force && reconciledFor === user.id && Date.now() - lastReconcileAt < 5000) {
    return Promise.resolve(true);
  }
  reconcileInFlight = doReconcile(user)
    .catch(() => false)
    .finally(() => {
      reconcileInFlight = null;
    });
  return reconcileInFlight;
}

// Sobe um salvamento local para a nuvem, respeitando as regras 1 e 2.
// Se a primeira leitura ainda não aconteceu, tenta reconciliar antes;
// o estado local já está no localStorage, então a reconcile enxerga a
// edição mais nova e decide certo.
export async function pushLocalState(user: User, json: string): Promise<void> {
  if (!firebaseConfigured() || user.provider !== "firebase" || !user.idToken) return;
  if (reconciledFor !== user.id) {
    const ok = await reconcile(user, true);
    if (!ok) return; // offline: fica no aparelho, sobe na próxima reconcile
    // A reconcile já comparou o localStorage (com esta edição) × nuvem.
    return;
  }
  const next = parseState(json);
  if (next && next.empty && lastCloud && !lastCloud.empty) return; // regra 2
  try {
    const token = await getValidIdToken(user);
    await firebaseSetData(user.id, token, json);
    lastCloud = next;
  } catch {
    // Falhou (rede/token): marca para reconciliar de novo no próximo foco.
    reconciledFor = "";
  }
}
