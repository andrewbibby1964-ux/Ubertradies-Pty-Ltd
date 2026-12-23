"use client";

import { useRef, useState } from "react";
import { useI18n } from "./I18nProvider";

export function DemoVideoPlayer({
  src,
  titleKey,
}: {
  src: string;
  titleKey: "demoCustomersTitle" | "demoTradiesTitle" | "demoProfessionalsTitle" | "demoMatchingTitle";
}) {
  const { t } = useI18n();
  const title = t(titleKey);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      setPlaying(false);
      return;
    }
    try {
      await video.play();
      setPlaying(true);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="mt-4">
      <video
        ref={videoRef}
        className="w-full rounded-xl bg-black"
        controls
        preload="metadata"
        playsInline
        poster={`${src}.jpg`}
        src={`${src}.mp4`}
        aria-label={title}
        onPlay={() => {
          setPlaying(true);
          document.querySelectorAll("video").forEach((other) => {
            if (other !== videoRef.current) other.pause();
          });
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-primary !py-2 !px-3 text-sm" onClick={togglePlayback}>
          {playing ? t("pauseDemo") : t("playDemo")}
        </button>
        <a className="btn btn-ghost !py-2 !px-3 text-sm" href={`${src}.mp4`} download>
          {t("downloadDemo")}
        </a>
        {failed ? <p className="text-sm text-red-700">{t("demoVideoFailed")}</p> : null}
      </div>
    </div>
  );
}
