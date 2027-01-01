"use client";

import Link from "next/link";
import { useRef } from "react";
import type { ShowcaseReview } from "@/lib/review-showcase";

export function ReviewShowcase({
  reviews,
  reviewCount,
  ratingAvg,
  canWrite,
  writeHref,
}: {
  reviews: ShowcaseReview[];
  reviewCount: number;
  ratingAvg: number;
  canWrite: boolean;
  writeHref: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  if (reviews.length === 0 || reviewCount === 0) return null;

  function scrollByCard(direction: number) {
    scroller.current?.scrollBy({ left: direction * 280, behavior: "smooth" });
  }

  return (
    <section className="shell py-8" aria-labelledby="review-showcase-heading">
      <div className="card p-6 grid gap-4 md:grid-cols-[16rem_1fr]">
        <div>
          <p className="text-sm font-semibold text-[var(--forest)]">Overall rating</p>
          <h2 id="review-showcase-heading" className="text-4xl mt-1">
            {ratingAvg.toFixed(1)} ★
          </h2>
          <p className="muted mt-1">{reviewCount} published {reviewCount === 1 ? "review" : "reviews"}</p>
          {canWrite ? (
            <Link href={writeHref} className="btn btn-primary tap-target mt-4">
              Write a review
            </Link>
          ) : (
            <p className="muted text-sm mt-4 leading-6">
              Reviews open after a customer and provider finish a real booked job. Only those customers can write a review.{" "}
              <Link href="/how-it-works">How reviews work</Link>
            </p>
          )}
        </div>
        <div>
          <div className="flex justify-end gap-2 mb-3">
            <button type="button" className="btn btn-ghost tap-target" onClick={() => scrollByCard(-1)} aria-label="Previous reviews">
              Previous
            </button>
            <button type="button" className="btn btn-ghost tap-target" onClick={() => scrollByCard(1)} aria-label="Next reviews">
              Next
            </button>
          </div>
          <div
            ref={scroller}
            className="review-carousel"
            tabIndex={0}
            aria-label="Published reviews"
          >
            {reviews.map((review) => (
              <article key={review.id} className="review-card card p-4">
                <p className="font-semibold">
                  {review.reviewerLabel} · {review.rating} ★
                </p>
                <p className="muted text-sm mt-1">{new Date(review.publishedAt).toLocaleDateString("en-AU")}</p>
                {review.comment ? <p className="mt-2 leading-6">{review.comment}</p> : null}
                <p className="mt-2 text-sm">
                  <Link href={`/tradies/${review.tradieId}`}>{review.businessName}</Link>
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
