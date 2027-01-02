"use client";

import { useI18n } from "@/components/I18nProvider";
import { T } from "@/components/T";

const DEMOS = [
  { id: "homeowners", title: "demoHomeownersTitle", body: "demoHomeownersBody", file: "homeowners" },
  { id: "business", title: "demoBusinessTitle", body: "demoBusinessBody", file: "business-government" },
  { id: "workers", title: "demoWorkersTitle", body: "demoWorkersBody", file: "workers" },
  { id: "career", title: "demoCareerTitle", body: "demoCareerBody", file: "career-change" },
  { id: "professionals", title: "demoProfessionalsTitle", body: "demoProfessionalsBody", file: "professionals" },
  { id: "onestop", title: "demoOnestopTitle", body: "demoOnestopBody", file: "one-stop" },
] as const;

export function DemoVideos() {
  const { locale } = useI18n();
  return (
    <section className="shell py-8" id="demonstration-videos" aria-labelledby="demonstration-videos-heading">
      <h2 id="demonstration-videos-heading" className="text-3xl">
        <T k="demoVideosTitle" />
      </h2>
      <p className="muted mt-2 max-w-3xl leading-7">
        <T k="demoVideosLead" />
      </p>
      <div className="grid-cards mt-5">
        {DEMOS.map((demo) => {
          const src = `/demos/${locale}/${demo.file}`;
          return (
            <article key={`${locale}-${demo.id}`} className="card p-4">
              <h3 className="text-xl">
                <T k={demo.title} />
              </h3>
              <p className="muted text-sm mt-2 leading-6">
                <T k={demo.body} />
              </p>
              <video
                key={`${locale}-${demo.file}`}
                className="mt-4 w-full rounded-xl bg-black"
                controls
                preload="metadata"
                playsInline
                poster={`${src}.jpg`}
                width={640}
                height={360}
                onError={(event) => {
                  const video = event.currentTarget;
                  if (video.dataset.fallback === "en" || locale === "en") return;
                  video.dataset.fallback = "en";
                  video.poster = `/demos/en/${demo.file}.jpg`;
                  video.src = `/demos/en/${demo.file}.mp4`;
                }}
              >
                <source src={`${src}.webm`} type="video/webm" />
                <source src={`${src}.mp4`} type="video/mp4" />
              </video>
              <details className="mt-3">
                <summary className="tap-target cursor-pointer font-semibold">Transcript</summary>
                <p className="muted text-sm mt-2 leading-6">
                  <T k={demo.body} />
                </p>
              </details>
            </article>
          );
        })}
      </div>
    </section>
  );
}
