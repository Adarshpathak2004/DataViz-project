import { TOKEN_KEY } from "@/constants/storageKeys";

// "Remember me" checked -> localStorage (survives browser restarts).
// Unchecked -> sessionStorage (cleared when the tab/browser closes).
// Only one of the two is ever written; reads check both so a stale copy in
// the other store can never win.
export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || null;
}

export function setToken(token, remember) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}
