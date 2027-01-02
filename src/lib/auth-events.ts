export const AUTH_CHANGED_EVENT = "ut-auth-changed";
export const DEMO_SWITCHED_EVENT = "ut-demo-switched";

export function notifyAuthChanged(): void {
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}
