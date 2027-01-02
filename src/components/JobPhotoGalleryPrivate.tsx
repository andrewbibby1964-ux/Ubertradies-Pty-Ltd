"use client";

import { useEffect, useState } from "react";
import { useI18n } from "./I18nProvider";

type Photo = { id: string; caption: string };

export function JobPhotoGalleryPrivate({ jobId, refreshKey }: { jobId: string; refreshKey?: string }) {
  const { t } = useI18n();
  const [photos, setPhotos] = useState<Photo[]>([]);

  useEffect(() => {
    fetch(`/api/jobs/${jobId}/photos`)
      .then((res) => (res.ok ? res.json() : { photos: [] }))
      .then((data) => {
        setPhotos(Array.isArray(data.photos) ? data.photos : []);
      })
      .catch(() => setPhotos([]));
  }, [jobId, refreshKey]);

  if (!photos.length) return null;
  return (
    <section className="card p-6">
      <h2 className="text-2xl">{t("jobPhotosPrivate")}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {photos.map((photo) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={photo.id}
            src={`/api/job-photos/${photo.id}`}
            alt={photo.caption || t("jobPhotosPrivate")}
            className="w-full rounded-xl"
          />
        ))}
      </div>
    </section>
  );
}
