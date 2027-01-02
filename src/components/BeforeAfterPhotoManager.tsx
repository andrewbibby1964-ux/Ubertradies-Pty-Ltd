"use client";

import { FormEvent, useEffect, useState } from "react";
import { MAX_WORK_PAIRS, type WorkPair } from "@/lib/work-photos";

export function BeforeAfterPhotoManager() {
  const [pairs, setPairs] = useState<WorkPair[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/tradie/work-pairs")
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
    const form = new FormData(formEl);
    setBusy(true);
    try {
      const res = await fetch("/api/tradie/work-pairs", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not upload that photo pair.");
        return;
      }
      setPairs(data.pairs || []);
      setNotice("Before and after photos added to the public listing.");
      formEl.reset();
    } catch {
      setError("Could not upload that photo pair.");
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id: string) {
    setError("");
    setNotice("");
    const res = await fetch(`/api/tradie/work-pairs/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not remove that photo pair.");
      return;
    }
    setPairs(data.pairs || []);
    setNotice("Before and after photos removed.");
  }

  return (
    <section className="card p-6 mt-6 grid gap-4">
      <div>
        <h2 className="text-2xl">Before and after photos</h2>
        <p className="muted mt-2 leading-6">
          Upload a before photo and an after photo of the same job, with a short caption. Location data is removed.
          Do not include customer names, phone numbers, or street addresses. Use JPEG, PNG, or WebP images under 2 MB.
          You can add up to {MAX_WORK_PAIRS} pairs.
        </p>
      </div>
      {pairs.length === 0 ? <p className="muted">No before and after pairs yet.</p> : null}
      <div className="grid gap-3">
        {pairs.map((pair) => (
          <figure key={pair.id} className="border border-[var(--line)] rounded-xl overflow-hidden">
            <div className="grid sm:grid-cols-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/tradie/photos/${pair.before_photo_id}`} alt={pair.caption || "Before photo"} className="w-full h-40 object-cover" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/tradie/photos/${pair.after_photo_id}`} alt={pair.caption || "After photo"} className="w-full h-40 object-cover" />
            </div>
            <figcaption className="p-3 text-sm grid gap-2">
              <span>{pair.caption || "Before and after"}</span>
              <button className="btn btn-ghost" type="button" onClick={() => onDelete(pair.id)}>
                Remove pair
              </button>
            </figcaption>
          </figure>
        ))}
      </div>
      <form onSubmit={onUpload} className="grid gap-3">
        <label className="field">
          <span>Before photo</span>
          <input className="input" name="before" type="file" accept="image/jpeg,image/png,image/webp" required />
        </label>
        <label className="field">
          <span>After photo</span>
          <input className="input" name="after" type="file" accept="image/jpeg,image/png,image/webp" required />
        </label>
        <label className="field">
          <span>Caption</span>
          <input className="input" name="caption" maxLength={160} placeholder="Bathroom retile, no street address" />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {notice ? <p className="text-sm text-[var(--forest)]">{notice}</p> : null}
        <button className="btn btn-primary w-fit" type="submit" disabled={busy || pairs.length >= MAX_WORK_PAIRS}>
          {busy ? "Uploading…" : "Upload before and after"}
        </button>
      </form>
    </section>
  );
}
