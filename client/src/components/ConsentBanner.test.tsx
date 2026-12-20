import { beforeEach, describe, expect, it, vi } from "vitest";

const hooks = vi.hoisted(() => ({ effects: [] as Array<() => unknown> }));
vi.mock("react", async (importOriginal) => ({
  ...await importOriginal<typeof import("react")>(),
  useCallback: (callback: unknown) => callback,
  useEffect: (effect: () => unknown) => { hooks.effects.push(effect); },
  useState: () => [true, vi.fn()],
}));
vi.mock("lucide-react", () => ({ Shield: () => null }));
vi.mock("wouter", () => ({ Link: () => null }));

import ConsentBanner from "./ConsentBanner";

describe("privacy choices", () => {
  let script: { id: string; defer: boolean; src: string; dataset: Record<string, string>; remove: () => void } | null;
  let stored: string | null;
  let denyWrites: boolean;
  let denyReads: boolean;
  let reload: ReturnType<typeof vi.fn>;

  function render() {
    hooks.effects = [];
    const banner = ConsentBanner()!;
    hooks.effects.forEach((effect) => effect());
    const actions = (banner.props as any).children[2].props.children;
    return { essential: actions[0].props.onClick, analytics: actions[1].props.onClick };
  }

  beforeEach(() => {
    script = null;
    stored = null;
    denyWrites = false;
    denyReads = false;
    reload = vi.fn();
    vi.stubEnv("VITE_ANALYTICS_ENDPOINT", "https://analytics.example");
    vi.stubEnv("VITE_ANALYTICS_WEBSITE_ID", "test");
    vi.stubGlobal("window", { name: "", location: { reload }, addEventListener: vi.fn(), removeEventListener: vi.fn() });
    vi.stubGlobal("localStorage", {
      getItem: () => { if (denyReads) throw new Error("blocked"); return stored; },
      setItem: (_key: string, value: string) => { if (denyWrites) throw new Error("blocked"); stored = value; },
    });
    vi.stubGlobal("document", {
      getElementById: () => script,
      createElement: () => ({ id: "", defer: false, src: "", dataset: {}, remove: () => { script = null; } }),
      head: { appendChild: (element: typeof script) => { script = element; } },
    });
  });

  it("keeps the site and consent controls usable when storage is denied", () => {
    denyReads = true;
    denyWrites = true;
    const choices = render();
    expect(script).toBeNull();
    choices.analytics();
    expect(script).not.toBeNull();
    choices.essential();
    expect(reload).toHaveBeenCalledOnce();
    script = null;
    render();
    expect(script).toBeNull();
  });

  it("does not restore a stale opt-in after a failed opt-out write", () => {
    stored = "analytics";
    const choices = render();
    expect(script).not.toBeNull();
    denyWrites = true;
    choices.essential();
    expect(reload).toHaveBeenCalledOnce();
    script = null;
    render();
    expect(script).toBeNull();
  });

  it("persists opt-out before reloading an active tracker", () => {
    stored = "analytics";
    const choices = render();
    choices.essential();
    expect(stored).toBe("essential");
    expect(reload).toHaveBeenCalledOnce();
    script = null;
    render();
    expect(script).toBeNull();
  });
});
