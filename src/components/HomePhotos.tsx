"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TradeBlurb, TradeLabel } from "@/components/CatalogLabel";
import { useI18n } from "@/components/I18nProvider";
import { tradeName } from "@/lib/constants";
import { TRADE_BLURB_KEYS, TRADE_KEYS } from "@/lib/i18n/catalog";
import { HOME_PHOTO_COPY } from "@/lib/i18n/home-photos";

type Photo = {
  file: string;
  trade: string;
  alt: string;
};

const HERO_PHOTOS: Photo[] = [
  { file: "cleaning", trade: "cleaning", alt: "Two cleaners wiping a table and vacuuming a bright living room" },
  { file: "carpentry", trade: "carpentry", alt: "A carpenter wearing safety glasses building a timber deck" },
  { file: "ndis", trade: "ndis-support", alt: "A doctor and a nurse talking with a wheelchair user during a community disability support visit" },
  { file: "accounting", trade: "accounting", alt: "An accountant reviewing financial reports with a client" },
  { file: "legal", trade: "legal-services", alt: "A solicitor explaining documents to a client in an office" },
  { file: "electrical", trade: "electrical", alt: "An electrician installing a wall switch" },
];

const GALLERY_PHOTOS: Photo[] = [
  { file: "plumbing", trade: "plumbing", alt: "A plumber repairing a pipe under a kitchen sink" },
  { file: "landscaping", trade: "landscaping-pools", alt: "Two landscapers planting shrubs in a residential garden" },
  { file: "painting", trade: "painting", alt: "A painter rolling green paint onto a living room wall" },
  { file: "mechanics", trade: "mechanics", alt: "A mechanic working on a car engine" },
  { file: "solar", trade: "solar", alt: "Two installers fitting a solar panel on a house roof" },
  { file: "training", trade: "trade-education", alt: "A trade trainer teaching two apprentices to measure timber" },
  { file: "it", trade: "it-technology", alt: "An IT technician setting up a computer and network equipment" },
  { file: "transport", trade: "transport-logistics", alt: "Two removalists carrying a sofa into a home" },
];

function photoSrc(photo: Photo) {
  return `/home-photos/${photo.file}.webp`;
}

function photoHref(photo: Photo) {
  return `/tradies?trade=${encodeURIComponent(photo.trade)}`;
}

function usePhotoAlt() {
  const { locale, t } = useI18n();
  return (photo: Photo) => {
    if (locale === "en") return photo.alt;
    const name = TRADE_KEYS[photo.trade];
    const blurb = TRADE_BLURB_KEYS[photo.trade];
    return [name ? t(name) : tradeName(photo.trade), blurb ? t(blurb) : ""].filter(Boolean).join(". ");
  };
}

export function HomeHeroPhotos() {
  const { locale, dir, t } = useI18n();
  const copy = HOME_PHOTO_COPY[locale];
  const alt = usePhotoAlt();
  const root = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState(0);
  const [rendered, setRendered] = useState<number[]>([0]);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!media.matches);
    const onMotion = () => setPlaying(!media.matches);
    const onVisibility = () => setPageVisible(!document.hidden);
    media.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVisibility);
    onVisibility();
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (root.current) observer.observe(root.current);
    return () => {
      media.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
    };
  }, []);

  const rotating = playing && !hovered && !focused && visible && pageVisible;

  useEffect(() => {
    if (!rotating) return;
    const next = (active + 1) % HERO_PHOTOS.length;
    const preload = window.setTimeout(() => {
      setRendered((current) => (current.includes(next) ? current : [...current, next]));
    }, 1500);
    const timer = window.setTimeout(() => {
      setActive(next);
      setRendered((current) => (current.includes(next) ? current : [...current, next]));
    }, 6000);
    return () => {
      window.clearTimeout(preload);
      window.clearTimeout(timer);
    };
  }, [active, rotating]);

  function select(index: number) {
    const next = (index + HERO_PHOTOS.length) % HERO_PHOTOS.length;
    setActive(next);
    setRendered((current) => (current.includes(next) ? current : [...current, next]));
  }

  const photo = HERO_PHOTOS[active];

  return (
    <div
      ref={root}
      className="home-photos"
      role="region"
      aria-roledescription="carousel"
      aria-label={copy.carousel}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          const forward = (event.key === "ArrowRight") !== (dir === "rtl");
          select(active + (forward ? 1 : -1));
        }
      }}
    >
      <div
        className="home-photos-stage"
        aria-live={rotating ? "off" : "polite"}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            const forward = (dx < 0) !== (dir === "rtl");
            select(active + (forward ? 1 : -1));
          }
        }}
      >
        {HERO_PHOTOS.map((item, index) =>
          rendered.includes(index) ? (
            <div
              key={item.file}
              className={`home-photo-slide${index === active ? " is-active" : ""}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${HERO_PHOTOS.length}`}
              aria-hidden={index !== active}
            >
              <Image
                src={photoSrc(item)}
                alt={alt(item)}
                fill
                sizes="(min-width: 1280px) 680px, (min-width: 1024px) 52vw, 100vw"
                priority={index === 0}
                loading={index === 0 ? undefined : "eager"}
                className="object-cover"
              />
            </div>
          ) : null,
        )}
      </div>
      <div className="home-photos-bar">
        <Link href={photoHref(photo)} className="home-photos-caption">
          <span>
            <strong>
              <TradeLabel slug={photo.trade} fallback={tradeName(photo.trade)} />
            </strong>
            <span className="home-photos-find">{t("navFindProviders")}</span>
          </span>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="home-photo-arrow">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
        <div className="home-photos-controls">
          <button type="button" className="home-photo-control" aria-label={copy.previous} title={copy.previous} onClick={() => select(active - 1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="home-photo-directional">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <span className="home-photos-count ltr-isolate">
            {active + 1} / {HERO_PHOTOS.length}
          </span>
          <button type="button" className="home-photo-control" aria-label={copy.next} title={copy.next} onClick={() => select(active + 1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="home-photo-directional">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
          <button
            type="button"
            className="home-photo-control"
            aria-label={playing ? copy.pause : copy.play}
            title={playing ? copy.pause : copy.play}
            onClick={() => {
              setPlaying(!playing);
              setFocused(false);
            }}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              {playing ? <path d="M9 6v12M15 6v12" /> : <path d="M8 5l11 7-11 7z" />}
            </svg>
          </button>
        </div>
      </div>
      <div className="home-photos-thumbs">
        {HERO_PHOTOS.map((item, index) => {
          const key = TRADE_KEYS[item.trade];
          const label = `${index + 1} / ${HERO_PHOTOS.length}: ${key ? t(key) : tradeName(item.trade)}`;
          return (
            <button
              key={item.file}
              type="button"
              className="home-photo-thumb"
              aria-label={label}
              aria-current={index === active ? "true" : undefined}
              title={label}
              onClick={() => select(index)}
            >
              <Image src={photoSrc(item)} alt="" fill sizes="120px" className="object-cover" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function HomePhotoGallery() {
  const { locale, t } = useI18n();
  const copy = HOME_PHOTO_COPY[locale];
  const alt = usePhotoAlt();

  return (
    <section className="shell home-photo-gallery" aria-labelledby="home-photo-gallery-title">
      <div className="home-photo-gallery-heading">
        <div>
          <h2 id="home-photo-gallery-title" className="text-3xl">
            {copy.gallery}
          </h2>
          <p className="muted mt-1 text-sm">{copy.illustrative}</p>
        </div>
        <Link href="/categories" className="btn btn-ghost">
          {t("fullDirectory")}
        </Link>
      </div>
      <div className="home-photo-grid">
        {GALLERY_PHOTOS.map((photo) => (
          <Link key={photo.file} href={photoHref(photo)} className="home-photo-card">
            <div className="home-photo-card-image">
              <Image
                src={photoSrc(photo)}
                alt={alt(photo)}
                fill
                sizes="(min-width: 1280px) 310px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="home-photo-card-body">
              <h3>
                <TradeLabel slug={photo.trade} fallback={tradeName(photo.trade)} />
                <svg aria-hidden="true" viewBox="0 0 24 24" className="home-photo-arrow">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </h3>
              <p>
                <TradeBlurb slug={photo.trade} fallback="" />
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
