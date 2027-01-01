import Link from "next/link";
import { T } from "@/components/T";
import { liveActivityHasItems, type LiveActivityFeed } from "@/lib/live-activity";

export function HomeLiveActivity({ feed }: { feed: LiveActivityFeed }) {
  if (!liveActivityHasItems(feed)) return null;

  return (
    <section className="shell py-8" aria-labelledby="home-live-activity-heading">
      <h2 id="home-live-activity-heading" className="text-3xl">
        <T k="homeLiveActivityTitle" />
      </h2>
      <p className="muted mt-2 leading-7 max-w-3xl">
        <T k="homeLiveActivityLead" />
      </p>
      <p className="muted mt-1 text-sm leading-6">
        <T k="homeLivePrivacyNote" />
      </p>
      <div className="grid gap-4 mt-5 md:grid-cols-2">
        {feed.businesses.length > 0 ? (
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="homeLiveBusinesses" />
            </h3>
            <ul className="mt-3 grid gap-2">
              {feed.businesses.map((item) => (
                <li key={item.id}>
                  <Link href={`/tradies/${item.id}`} className="font-semibold tap-target">
                    {item.businessName}
                  </Link>
                  {item.region ? <span className="muted"> · {item.region}</span> : null}
                </li>
              ))}
            </ul>
          </article>
        ) : null}
        {feed.openJobs.length > 0 ? (
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="homeLiveOpenJobs" />
            </h3>
            <ul className="mt-3 grid gap-2">
              {feed.openJobs.map((item) => (
                <li key={item.id}>
                  <Link href={`/jobs/${item.id}`} className="font-semibold tap-target">
                    {item.title}
                  </Link>
                  <span className="muted">
                    {" "}
                    · {item.tradeName}
                    {item.location ? ` · ${item.location}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ) : null}
        {feed.completedJobs.length > 0 ? (
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="homeLiveCompletedJobs" />
            </h3>
            <ul className="mt-3 grid gap-2">
              {feed.completedJobs.map((item) => (
                <li key={item.id}>
                  <span className="font-semibold">{item.tradeName}</span>
                  {item.location ? <span className="muted"> · {item.location}</span> : null}
                </li>
              ))}
            </ul>
          </article>
        ) : null}
        {feed.reviews.length > 0 ? (
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="homeLiveReviews" />
            </h3>
            <ul className="mt-3 grid gap-3">
              {feed.reviews.map((item) => (
                <li key={item.id}>
                  <Link href={`/tradies/${item.tradieId}`} className="font-semibold tap-target">
                    {item.businessName}
                  </Link>
                  <span className="muted"> · {item.rating} ★</span>
                  {item.comment ? <p className="muted text-sm mt-1 leading-6">{item.comment}</p> : null}
                </li>
              ))}
            </ul>
          </article>
        ) : null}
      </div>
    </section>
  );
}
