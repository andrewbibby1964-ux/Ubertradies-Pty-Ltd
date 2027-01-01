"use client";

import { FormEvent, useEffect, useState } from "react";
import type { TradieWorkPair } from "@/lib/types";
import { workPhotoUrl } from "./WorkPhotoGallery";
import { publicWorkCaption } from "@/lib/work-photos";

export function WorkPhotoManager() {
  const [pairs, setPairs] = useState<TradieWorkPair[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/tradie/work-photos")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.pairs)) setPairs(data.pairs);
      })
      .catch(() => setError("Could not load before and after photos."));
  }, []);

  async function onUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const formEl = event.currentTarget;
    setBusy(true);
    const res = await fetch("/api/tradie/work-photos", { method: "POST", body: new FormData(formEl) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not upload those photos.");
      return;
    }
    setPairs(data.pairs || []);
    setNotice("Before and after photos added to the public listing.");
    formEl.reset();
  }

  async function onDelete(id: string) {
    setError("");
    const res = await fetch(`/api/tradie/work-photos?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not remove those photos.");
      return;
    }
    setPairs(data.pairs || []);
  }

  return (
    <section className="card p-6 mt-6 grid gap-4">
      <h2 className="text-2xl">Before and after photos</h2>
      <p className="muted text-sm leading-6">
        Upload a before photo and an after photo with an optional caption. Do not include a customer address.
      </p>
      <form onSubmit={onUpload} className="grid gap-3">
        <label className="field">
          <span>Before photo</span>
          <input className="input" type="file" name="before" accept="image/jpeg,image/png,image/webp" required />
        </label>
        <label className="field">
          <span>After photo</span>
          <input className="input" type="file" name="after" accept="image/jpeg,image/png,image/webp" required />
        </label>
        <label className="field">
          <span>Caption</span>
          <input className="input" name="caption" maxLength={160} placeholder="What changed" />
        </label>
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? "Uploading…" : "Add before and after pair"}
        </button>
      </form>
      {error ? <p className="notice">{error}</p> : null}
      {notice ? <p className="text-sm">{notice}</p> : null}
      <div className="grid gap-3">
        {pairs.map((pair) => (
          <div key={pair.id} className="border border-[var(--line)] rounded-xl p-3 grid gap-2">
            <div className="grid sm:grid-cols-2 gap-2">
              {pair.photos.map((photo) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={photo.id} src={workPhotoUrl(photo.id)} alt={photo.kind} className="w-full h-32 object-cover rounded-lg" />
              ))}
            </div>
            {publicWorkCaption(pair.caption) ? <p className="text-sm">{publicWorkCaption(pair.caption)}</p> : null}
            <button className="btn btn-ghost" type="button" onClick={() => onDelete(pair.id)}>
              Remove pair
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
