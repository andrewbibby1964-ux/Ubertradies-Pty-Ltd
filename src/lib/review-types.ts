import type { Review } from "./types";

export type ReviewerRole = "customer" | "tradie";

export type PartyReview = {
  id: string;
  job_id: string;
  reviewer_user_id: string;
  reviewer_role: ReviewerRole;
  reviewee_user_id: string;
  tradie_id: string;
  customer_id: string;
  rating: number;
  comment: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  reviewer_name?: string;
};

export type JobReviewState = {
  legacyReview: Review | null;
  myReview: PartyReview | null;
  counterpartReview: PartyReview | null;
  published: boolean;
  canSubmit: boolean;
  canEdit: boolean;
  windowEndsAt: string | null;
  customerRating: { rating_avg: string; review_count: number } | null;
  partyReviews: PartyReview[];
};
