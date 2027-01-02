"use client";

import { FormEvent, useEffect, useState } from "react";
import { MAX_TRADIE_PHOTOS } from "@/lib/photos";
import type { TradiePhoto } from "@/lib/types";

export function JobPhotoManager() {
  const [photos, setPhotos] = useState<TradiePhoto[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/tradie/photos")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.photos)) setPhotos(data.photos);
      })
      .catch(() => setError("Could not load job photos."));
  }, []);

  async function onUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    setBusy(true);
    const res = await fetch("/api/tradie/photos", { method: "POST", body: form });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not upload that photo.");
      return;
    }
    setPhotos(data.photos || []);
    setNotice("Job photo added to the public listing.");
    formEl.reset();
  }

  async function onDelete(id: string) {
    setError("");
    setNotice("");
    const res = await fetch(`/api/tradie/photos/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not remove that photo.");
      return;
    }
    setPhotos(data.photos || []);
    setNotice("Job photo removed.");
  }

  return (
    <section className="card p-6 mt-6 grid gap-4">
      <div>
        <h2 className="text-2xl">Job photos</h2>
        <p className="muted mt-2 leading-6">
          Upload photos of finished jobs so clients can see the work. These photos appear on the public listing. Use
          JPEG, PNG, or WebP images under 2 MB. You can add up to {MAX_TRADIE_PHOTOS} photos.
        </p>
      </div>
      {photos.length === 0 ? <p className="muted">No job photos yet.</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {photos.map((photo) => (
          <figure key={photo.id} className="border border-[var(--line)] rounded-xl overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/photos/${photo.id}`} alt={photo.caption || "Job photo"} className="w-full h-40 object-cover" />
            <figcaption className="p-3 text-sm grid gap-2">
              <span>{photo.caption || "Job photo"}</span>
              <button className="btn btn-ghost" type="button" onClick={() => onDelete(photo.id)}>
                Remove photo
              </button>
            </figcaption>
          </figure>
        ))}
      </div>
      <form onSubmit={onUpload} className="grid gap-3">
        <label className="field">
          <span>Photo of a job</span>
          <input className="input" name="photo" type="file" accept="image/jpeg,image/png,image/webp" required />
        </label>
        <label className="field">
          <span>Caption</span>
          <input className="input" name="caption" maxLength={160} placeholder="Kitchen renovation in Marrickville" />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {notice ? <p className="text-sm text-[var(--forest)]">{notice}</p> : null}
        <button className="btn btn-primary w-fit" type="submit" disabled={busy || photos.length >= MAX_TRADIE_PHOTOS}>
          {busy ? "Uploading…" : "Upload job photo"}
        </button>
      </form>
    </section>
  );
}
