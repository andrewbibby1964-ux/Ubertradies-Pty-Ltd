/* Design reminder: privacy is a first-class safety control; the choice must be plain, reversible and never pre-selected. */
import { useCallback, useEffect, useState } from "react";
import { Shield } from "lucide-react";
import { Link } from "wouter";

type Consent = "essential" | "analytics";
const choiceKey = "ubertradies-privacy-choice";
const tabPrefix = "ubertradies-privacy:";

function tabChoice(): "essential" | null {
  try {
    if (!window.name.startsWith(tabPrefix)) return null;
    const saved = JSON.parse(window.name.slice(tabPrefix.length));
    return saved.choice === "essential" ? "essential" : null;
  } catch {
    return null;
  }
}

function setTabChoice(choice: "essential" | null): boolean {
  try {
    if (!choice && !tabChoice()) return true;
    let previousName = window.name;
    if (tabChoice()) previousName = JSON.parse(window.name.slice(tabPrefix.length)).previousName;
    window.name = choice ? tabPrefix + JSON.stringify({ choice, previousName }) : previousName;
    return choice ? tabChoice() === choice : !tabChoice();
  } catch {
    return false;
  }
}

function setAnalytics(enabled: boolean) {
  const existing = document.getElementById("ubertradies-analytics");
  if (!enabled) {
    existing?.remove();
    return;
  }
  if (existing) return;
  const endpoint = import.meta.env.VITE_ANALYTICS_ENDPOINT;
  const websiteId = import.meta.env.VITE_ANALYTICS_WEBSITE_ID;
  if (!endpoint || !websiteId) return;
  const script = document.createElement("script");
  script.id = "ubertradies-analytics";
  script.defer = true;
  script.src = `${endpoint.replace(/\/$/, "")}/umami`;
  script.dataset.websiteId = websiteId;
  document.head.appendChild(script);
}

export default function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [storageError, setStorageError] = useState(false);

  const applyChoice = useCallback((choice: Consent) => {
    let saved = false;
    try {
      localStorage.setItem(choiceKey, choice);
      saved = localStorage.getItem(choiceKey) === choice;
    } catch {
      // The choice can still be kept for this tab.
    }
    // A tab-scoped opt-out survives reload when localStorage cannot be written.
    const tabSaved = choice === "essential" && !saved ? setTabChoice("essential") : setTabChoice(null);
    if (!saved && !tabSaved && choice === "essential" && document.getElementById("ubertradies-analytics")) {
      setStorageError(true);
      return;
    }
    setStorageError(false);
    if (choice === "essential" && document.getElementById("ubertradies-analytics")) {
      window.location.reload();
      return;
    }
    setAnalytics(choice === "analytics");
    setOpen(false);
  }, []);

  useEffect(() => {
    let saved: Consent | null = tabChoice();
    if (!saved) {
      try {
        const stored = localStorage.getItem(choiceKey);
        if (stored === "essential" || stored === "analytics") saved = stored;
      } catch {
        // Leave analytics off until the visitor chooses for this tab.
      }
    }
    if (saved) setAnalytics(saved === "analytics");
    else setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener("ubertradies:privacy", reopen);
    return () => window.removeEventListener("ubertradies:privacy", reopen);
  }, []);

  if (!open) return null;

  return (
    <aside className="consent-banner" aria-label="Privacy choices">
      <div className="consent-icon"><Shield /></div>
      <div className="consent-copy">
        <strong>Your privacy choice</strong>
        <p>Essential browser storage remembers this choice. Optional audience analytics remains off unless you allow it. <Link href="/privacy">Read the privacy notice.</Link></p>
        {storageError && <p role="alert">Your choice could not be saved. Close this tab to stop analytics.</p>}
      </div>
      <div className="consent-actions">
        <button type="button" className="button secondary" onClick={() => applyChoice("essential")}>Essential only</button>
        <button type="button" className="button primary" onClick={() => applyChoice("analytics")}>Allow analytics</button>
      </div>
    </aside>
  );
}
