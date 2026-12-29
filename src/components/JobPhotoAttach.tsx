"use client";

import { useI18n } from "./I18nProvider";

export function JobPhotoAttach({
  files,
  onChange,
}: {
  files: File[];
  onChange: (files: File[]) => void;
}) {
  const { t } = useI18n();
  return (
    <label className="field">
      <span>{t("jobPhotosOptional")}</span>
      <input
        className="input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={(event) => onChange(Array.from(event.target.files ?? []).slice(0, 6))}
      />
      <span className="muted text-sm leading-6">{t("jobPhotosHelp")}</span>
      {files.length ? <span className="text-sm">{files.map((file) => file.name).join(", ")}</span> : null}
    </label>
  );
}

export async function uploadJobPhotos(jobId: string, files: File[]): Promise<{ failed: string[] }> {
  const failed: string[] = [];
  for (const file of files) {
    try {
      const form = new FormData();
      form.set("photo", file);
      const response = await fetch(`/api/jobs/${jobId}/photos`, { method: "POST", body: form });
      if (!response.ok) failed.push(file.name);
    } catch {
      failed.push(file.name);
    }
  }
  return { failed };
}
