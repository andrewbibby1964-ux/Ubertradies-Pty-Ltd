import { T } from "@/components/T";

const DEMOS = [
  {
    id: "customers",
    title: "demoCustomersTitle",
    body: "demoCustomersBody",
    src: "/demos/customers-and-clients",
  },
  {
    id: "tradies",
    title: "demoTradiesTitle",
    body: "demoTradiesBody",
    src: "/demos/tradies",
  },
  {
    id: "professionals",
    title: "demoProfessionalsTitle",
    body: "demoProfessionalsBody",
    src: "/demos/professionals",
  },
  {
    id: "matching",
    title: "demoMatchingTitle",
    body: "demoMatchingBody",
    src: "/demos/matching",
  },
] as const;

export function DemoVideos() {
  return (
    <section className="shell py-8" id="demonstration-videos" aria-labelledby="demonstration-videos-heading">
      <h2 id="demonstration-videos-heading" className="text-3xl">
        <T k="demoVideosTitle" />
      </h2>
      <p className="muted mt-2 max-w-3xl leading-7">
        <T k="demoVideosLead" />
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {DEMOS.map((demo) => (
          <article key={demo.id} className="card p-4">
            <h3 className="text-xl">
              <T k={demo.title} />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k={demo.body} />
            </p>
            <video
              className="mt-4 w-full rounded-xl bg-black"
              controls
              preload="metadata"
              playsInline
              poster={`${demo.src}.jpg`}
            >
              <source src={`${demo.src}.webm`} type="video/webm" />
              <source src={`${demo.src}.mp4`} type="video/mp4" />
            </video>
          </article>
        ))}
      </div>
    </section>
  );
}
