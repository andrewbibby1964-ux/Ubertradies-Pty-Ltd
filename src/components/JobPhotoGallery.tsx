"use client";

import { photoPublicUrl } from "@/lib/photos";
import type { TradiePhoto } from "@/lib/types";
import { useI18n } from "./I18nProvider";

export function JobPhotoGallery({ photos }: { photos: TradiePhoto[] }) {
  const { t } = useI18n();
  return (
    <section className="mt-8">
      <h2 className="text-2xl">{t("jobPhotos")}</h2>
      {photos.length === 0 ? <p className="muted mt-3">{t("noJobPhotos")}</p> : null}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {photos.map((photo) => (
          <figure key={photo.id} className="border border-[var(--line)] rounded-xl overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoPublicUrl(photo.id)}
              alt={photo.caption || t("jobPhoto")}
              width={640}
              height={192}
              loading="lazy"
              decoding="async"
              className="w-full h-48 object-cover"
            />
            {photo.caption ? <figcaption className="p-3 text-sm">{photo.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
    </section>
  );
}
