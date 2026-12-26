import { useStore } from "./store";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// The free Render server needs about 30 s to wake up
const TIMEOUT = 60000;
const MESSAGES = {
  401: "Veuillez vous connecter.",
  403: "Vous n’avez pas accès à cette action.",
  404: "Élément introuvable.",
  409: "Conflit : les données ont changé. Actualisez puis réessayez.",
  422: "Saisie invalide.",
};
let slowRequests = 0;

export async function api(path, method = "GET", body) {
  const { user, logout, setSlow } = useStore.getState();
  const isForm = body instanceof FormData;
  const controller = new AbortController();
  const abort = setTimeout(() => controller.abort(), TIMEOUT);
  let isSlow = false;
  const slowTimer = setTimeout(() => {
    isSlow = true;
    slowRequests += 1;
    setSlow(true);
  }, 3000);

  try {
    let res;
    try {
      res = await fetch(API_URL + path, {
        method,
        signal: controller.signal,
        headers: {
          ...(!isForm && { "Content-Type": "application/json" }),
          ...(user && { Authorization: `Bearer ${user.token}` }),
        },
        body: isForm ? body : body && JSON.stringify(body),
      });
    } catch {
      throw new Error("Serveur injoignable. Vérifiez votre connexion puis réessayez.");
    }
    const data = await res.json().catch(() => null);
    if (res.status === 401 && user) {
      logout(true);
      throw new Error("Session expirée. Reconnectez-vous.");
    }
    if (!res.ok) {
      const fallback =
        res.status >= 500 ? "Erreur du serveur. Réessayez." : "La requête a échoué.";
      throw new Error(
        typeof data?.detail === "string"
          ? data.detail
          : (MESSAGES[res.status] ?? fallback),
      );
    }
    if (data === null && res.status !== 204) {
      throw new Error("Réponse illisible du serveur. Réessayez.");
    }
    return data ?? {};
  } finally {
    clearTimeout(abort);
    clearTimeout(slowTimer);
    if (isSlow) slowRequests -= 1;
    setSlow(slowRequests > 0);
  }
}
