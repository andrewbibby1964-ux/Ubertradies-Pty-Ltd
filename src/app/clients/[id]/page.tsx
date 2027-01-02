import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SampleBadge } from "@/components/Badges";
import { T } from "@/components/T";
import { getCurrentUser } from "@/lib/auth";
import { pageMetadata } from "@/lib/seo";
import { publicWebsiteHref } from "@/lib/photos";
import { getClientProfileFor, getTradieByUserId } from "@/lib/queries";
import { getCustomerRatingForTradies, listPublishedCustomerReviews } from "@/lib/review-store";
import { isUuid } from "@/lib/validate";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return pageMetadata({
    title: "Client information",
    description: "Private Ubertradies client information for a connected job.",
    path: `/clients/${id}`,
    index: false,
  });
}

export default async function ClientInformationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/clients/${id}`);
  const profile = user.role === "tradie" ? await getTradieByUserId(user.id) : null;
  const client = await getClientProfileFor(id, { id: user.id, role: user.role, tradieProfileId: profile?.id });
  if (!client) notFound();
  const website = publicWebsiteHref(client.website_url);
  const showCustomerRating = user.role === "tradie" || user.role === "admin";
  const customerRating = showCustomerRating ? await getCustomerRatingForTradies(client.id) : null;
  const customerReviews = showCustomerRating ? await listPublishedCustomerReviews(client.id) : [];

  return (
    <div className="shell py-10 max-w-3xl">
      <article className="card p-6">
        <div className="flex flex-wrap gap-2">
          <SampleBadge show={client.is_demo} />
          <span className="badge badge-muted">
            <T k="roleCustomer" />
          </span>
        </div>
        <h1 className="text-4xl mt-4">{client.name}</h1>
        <p className="muted mt-2">
          {[client.client_type, client.suburb, client.region, client.country].filter(Boolean).join(" · ") || (
            <T k="viewClientInfo" />
          )}
        </p>
        {website ? (
          <p className="mt-3">
            <a href={website} rel="noreferrer" target="_blank">
              {website}
            </a>
          </p>
        ) : null}
        {customerRating ? (
          <div className="mt-6">
            <h2 className="text-2xl">Customer rating</h2>
            <p className="mt-2">
              {customerRating.review_count > 0
                ? `${customerRating.rating_avg} ★ · ${customerRating.review_count} published review${customerRating.review_count === 1 ? "" : "s"}`
                : "No published customer reviews yet."}
            </p>
            <p className="muted text-sm mt-1">Customer ratings are shown to providers only. They are not public.</p>
            <div className="mt-3 grid gap-3">
              {customerReviews.map((item) => (
                <div key={item.id} className="border border-[var(--line)] rounded-xl p-4">
                  <p className="font-semibold">
                    {item.rating} ★ · {item.reviewer_name}
                  </p>
                  <p className="muted text-sm mt-1">{item.comment}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
        <h2 className="text-2xl mt-6">About</h2>
        <p className="mt-3 leading-7">{client.bio || "This client has not added a bio yet."}</p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2 text-sm">
          <div>
            <dt className="muted">Location</dt>
            <dd>
              {[client.suburb, client.region, client.country].filter(Boolean).join(", ") || <T k="notSupplied" />}
            </dd>
          </div>
          <div>
            <dt className="muted">Website</dt>
            <dd>
              {website ? (
                <a href={website} rel="noreferrer" target="_blank">
                  {website}
                </a>
              ) : client.contact_locked ? (
                "Shown after you unlock a lead from this client"
              ) : (
                <T k="notSupplied" />
              )}
            </dd>
          </div>
        </dl>
        {website ? (
          <a href={website} className="btn btn-primary mt-6" rel="noreferrer" target="_blank">
            <T k="visitWebsite" />
          </a>
        ) : client.contact_locked ? (
          <p className="muted mt-6">
            This client’s full name and website appear after you unlock one of their leads or buy a credit pack.
          </p>
        ) : (
          <p className="muted mt-6">This page is the client information. No website has been registered.</p>
        )}
        <p className="mt-4">
          <Link href="/dashboard">
            <T k="dashboard" />
          </Link>
        </p>
      </article>
    </div>
  );
}
