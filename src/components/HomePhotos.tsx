"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TradeBlurb, TradeLabel } from "@/components/CatalogLabel";
import { useI18n } from "@/components/I18nProvider";
import { tradeName } from "@/lib/constants";
import {
  HOME_SLIDE_GROUPS,
  HOME_SLIDES,
  orderedHomeSlides,
  type HomeSlide,
  type HomeSlideFilter,
} from "@/lib/home-slideshow";
import { TRADE_BLURB_KEYS, TRADE_KEYS } from "@/lib/i18n/catalog";
import { HOME_FIND_HEADING, HOME_PHOTO_COPY, HOME_SLIDE_EXTRA_LABELS, HOME_SLIDE_LABELS } from "@/lib/i18n/home-photos";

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

function slideSrc(slide: HomeSlide) {
  return `/home-photos/${slide.file}.webp`;
}

function useSlideCopy() {
  const { locale, t } = useI18n();
  return (slide: HomeSlide) => {
    if (slide.trade) {
      const key = TRADE_KEYS[slide.trade];
      return key ? t(key) : tradeName(slide.trade);
    }
    if (slide.labelKey === "gardener" || slide.labelKey === "lawnMowing") {
      return HOME_SLIDE_EXTRA_LABELS[locale][slide.labelKey];
    }
    if (slide.labelKey) return HOME_SLIDE_LABELS[locale][slide.labelKey];
    return slide.id;
  };
}

function useSlideAlt() {
  const { locale } = useI18n();
  const caption = useSlideCopy();
  return (slide: HomeSlide) => {
    if (locale === "en") return slide.alt;
    return caption(slide);
  };
}

function filterLabel(filter: HomeSlideFilter, copy: (typeof HOME_PHOTO_COPY)["en"]) {
  switch (filter) {
    case "all":
      return copy.filterAll;
    case "trades":
      return copy.filterTrades;
    case "civil":
      return copy.filterCivil;
    case "government":
      return copy.filterGovernment;
    case "commercial":
      return copy.filterCommercial;
    case "professional":
      return copy.filterProfessional;
    case "training":
      return copy.filterTraining;
    case "health":
      return copy.filterHealth;
    default: {
      const exhaustive: never = filter;
      return exhaustive;
    }
  }
}

export function HomeRollingSlideshow({ placement = "section" }: { placement?: "top" | "section" }) {
  const { locale, dir, t } = useI18n();
  const copy = HOME_PHOTO_COPY[locale];
  const caption = useSlideCopy();
  const alt = useSlideAlt();
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const halfWidth = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const [filter, setFilter] = useState<HomeSlideFilter>("all");
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const isTop = placement === "top";
  const catalog = isTop ? orderedHomeSlides() : HOME_SLIDES;

  const slides = filter === "all" ? catalog : catalog.filter((slide) => slide.group === filter);
  const loopSlides = !reducedMotion && slides.length > 1 ? [...slides, ...slides] : slides;
  const rolling = playing && !hovered && !focused && visible && pageVisible && !reducedMotion && slides.length > 1;

  function applyTrackOffset() {
    if (!track.current || reducedMotion) return;
    const x = dir === "rtl" ? offset.current : -offset.current;
    track.current.style.transform = `translate3d(${x}px,0,0)`;
  }

  function wrapOffset(half: number) {
    if (half <= 0) return;
    offset.current = ((offset.current % half) + half) % half;
  }

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setReducedMotion(media.matches);
      setPlaying(!media.matches);
    };
    const onVisibility = () => setPageVisible(!document.hidden);
    syncMotion();
    media.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", onVisibility);
    onVisibility();
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (root.current) observer.observe(root.current);
    return () => {
      media.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    offset.current = 0;
    if (track.current) track.current.style.transform = reducedMotion ? "" : "translate3d(0,0,0)";
    if (viewport.current) viewport.current.scrollLeft = 0;
    const measure = () => {
      halfWidth.current =
        !reducedMotion && track.current && slides.length > 1 ? track.current.scrollWidth / 2 : 0;
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [filter, locale, reducedMotion, slides.length]);

  useEffect(() => {
    if (!rolling) return;
    let frame = 0;
    let last = performance.now();
    const speed = 42;
    const tick = (now: number) => {
      const delta = Math.min(48, now - last);
      last = now;
      const half = halfWidth.current;
      if (half > 0 && track.current) {
        offset.current += (delta / 1000) * speed;
        wrapOffset(half);
        const x = dir === "rtl" ? offset.current : -offset.current;
        track.current.style.transform = `translate3d(${x}px,0,0)`;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [rolling, dir, filter]);

  function nudge(direction: 1 | -1) {
    const card = track.current?.querySelector<HTMLElement>(".home-rolling-card");
    const step = (card?.offsetWidth ?? 260) + 16;
    if (reducedMotion) {
      const scroller = viewport.current;
      if (!scroller) return;
      scroller.scrollBy({ left: (dir === "rtl" ? -direction : direction) * step });
      return;
    }
    const half = halfWidth.current;
    if (!track.current || half <= 0) return;
    offset.current += direction * step;
    wrapOffset(half);
    applyTrackOffset();
  }

  return (
    <section
      ref={root}
      className={`home-rolling-slideshow${isTop ? " is-top" : ""}`}
      aria-labelledby="home-rolling-slideshow-title"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerDown={() => setHovered(true)}
      onPointerUp={() => setHovered(false)}
      onPointerCancel={() => setHovered(false)}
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
          nudge(forward ? 1 : -1);
        }
      }}
    >
      <div className="shell home-rolling-heading">
        <div>
          <h2 id="home-rolling-slideshow-title" className={isTop ? "home-rolling-find-title" : "text-3xl"}>
            {isTop ? HOME_FIND_HEADING[locale] : copy.rolling}
          </h2>
          {isTop ? null : (
            <>
              <p className="muted mt-1 text-sm">{copy.rollingLead}</p>
              <p className="muted mt-1 text-sm">{copy.illustrative}</p>
            </>
          )}
        </div>
        <div className="home-rolling-controls">
          <button type="button" className="home-photo-control" aria-label={copy.previous} title={copy.previous} onClick={() => nudge(-1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="home-photo-directional">
              <path d="M15 6l-6 6 6 6" />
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
          <button type="button" className="home-photo-control" aria-label={copy.next} title={copy.next} onClick={() => nudge(1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="home-photo-directional">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
          {isTop ? null : (
            <Link href="/categories" className="btn btn-ghost">
              {t("fullDirectory")}
            </Link>
          )}
        </div>
      </div>
      {isTop ? null : (
        <div className="shell home-rolling-filters" role="tablist" aria-label={copy.rollingCarousel}>
          {(["all", ...HOME_SLIDE_GROUPS] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              className={`home-rolling-filter${filter === item ? " is-active" : ""}`}
              aria-selected={filter === item}
              onClick={() => setFilter(item)}
            >
              {filterLabel(item, copy)}
            </button>
          ))}
        </div>
      )}
      <div
        ref={viewport}
        className={`home-rolling-viewport${reducedMotion ? " is-static" : ""}`}
        role="region"
        aria-roledescription="carousel"
        aria-label={copy.rollingCarousel}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = { x: touch.clientX, y: touch.clientY };
          swiped.current = false;
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start || reducedMotion) return;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            swiped.current = true;
            const forward = (dx < 0) !== (dir === "rtl");
            nudge(forward ? 1 : -1);
          }
        }}
        onTouchCancel={() => {
          touchStart.current = null;
        }}
        onClickCapture={(event) => {
          if (!swiped.current) return;
          event.preventDefault();
          event.stopPropagation();
          swiped.current = false;
        }}
      >
        <div ref={track} className="home-rolling-track">
          {loopSlides.map((slide, index) => {
            const duplicate = index >= slides.length;
            const eager = index < (isTop ? 4 : 6);
            return (
              <Link
                key={`${slide.id}-${duplicate ? "loop" : "main"}`}
                href={slide.href}
                className="home-rolling-card"
                aria-hidden={duplicate || undefined}
                tabIndex={duplicate ? -1 : undefined}
              >
                <span className="home-rolling-card-image">
                  <Image
                    src={slideSrc(slide)}
                    alt={duplicate ? "" : alt(slide)}
                    width={1152}
                    height={864}
                    sizes={isTop ? "(min-width: 1024px) 220px, (min-width: 640px) 188px, 42vw" : "(min-width: 1024px) 280px, (min-width: 640px) 240px, 78vw"}
                    priority={isTop && index === 0}
                    loading={isTop && index === 0 ? undefined : eager ? "eager" : "lazy"}
                    className="home-rolling-card-photo"
                  />
                </span>
                <span className="home-rolling-card-caption">{caption(slide)}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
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
