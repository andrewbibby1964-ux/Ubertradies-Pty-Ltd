"use client";

import { FormEvent, useEffect, useState } from "react";

type DocumentRow = {
  id: string;
  kind: string;
  file_name: string;
  expiry_date: string | null;
  review_status: string;
};

export function TradieDocumentUpload() {
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/tradie/documents");
    const data = await res.json().catch(() => ({}));
    if (res.ok) setDocuments(data.documents ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const form = event.currentTarget;
    const body = new FormData(form);
    const res = await fetch("/api/tradie/documents", { method: "POST", body });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Could not upload that document.");
      return;
    }
    form.reset();
    setNotice("Document uploaded. An operator still needs to review it.");
    await load();
  }

  async function remove(item: DocumentRow) {
    setError("");
    setNotice("");
    const res = await fetch(`/api/tradie/documents/${item.id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Could not remove that document.");
      return;
    }
    setNotice("Document removed.");
    await load();
  }

  return (
    <section className="card p-6 grid gap-4">
      <div>
        <h2 className="text-2xl">Insurance, qualification, and identity evidence</h2>
        <p className="muted text-sm mt-2 leading-6">
          Upload public liability insurance evidence, qualifications or certificates, licence evidence, or identity
          evidence. Files stay private to you and the operator. Uploading a file does not mark it as checked.
        </p>
      </div>
      <form onSubmit={onSubmit} className="grid gap-3">
        <label className="field">
          <span>Document type</span>
          <select className="input tap-target" name="kind" required defaultValue="insurance">
            <option value="insurance">Public liability insurance evidence</option>
            <option value="qualification">Qualification or certificate</option>
            <option value="licence">Licence evidence</option>
            <option value="identity">Identity evidence</option>
          </select>
        </label>
        <label className="field">
          <span>Expiry date</span>
          <input className="input tap-target" type="date" name="expiryDate" />
        </label>
        <label className="field">
          <span>File (PDF or image, up to 4 MB)</span>
          <input className="input tap-target" type="file" name="document" accept="application/pdf,image/jpeg,image/png,image/webp" required />
        </label>
        <button className="btn btn-primary tap-target" type="submit">
          Upload evidence
        </button>
      </form>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {notice ? <p className="text-sm text-[var(--forest)]">{notice}</p> : null}
      <ul className="grid gap-2 text-sm">
        {documents.map((item) => (
          <li key={item.id}>
            <a href={`/api/tradie/documents/${item.id}`} className="font-semibold tap-target">
              {item.kind}: {item.file_name || "document"}
            </a>
            <span className="muted">
              {" "}
              · {item.review_status}
              {item.expiry_date ? ` · expires ${item.expiry_date}` : ""}
            </span>{" "}
            <button
              className="btn btn-ghost tap-target"
              type="button"
              aria-label={`Remove ${item.kind} document ${item.file_name}`}
              onClick={() => void remove(item)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
