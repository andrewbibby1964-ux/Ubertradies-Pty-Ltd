/** Where the reset page keeps its one-time token for this tab, so a refresh does not lose it. */
export const RESET_TOKEN_KEY = "ut_reset_token";

export function forgetStoredToken() {
  try {
    window.sessionStorage.removeItem(RESET_TOKEN_KEY);
  } catch {
    // Storage is switched off, so nothing was kept.
  }
}
