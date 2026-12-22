import type { JobStatus, Role, VerificationStatus } from "./constants";

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  phone: string | null;
  suburb: string | null;
  region: string | null;
  country?: string | null;
  timezone?: string | null;
  locale?: string | null;
  client_type?: string | null;
  is_demo: boolean;
  identity_sub?: string | null;
};

export type TradieCard = {
  id: string;
  user_id: string;
  business_name: string;
  bio: string;
  hourly_rate_min: string | null;
  hourly_rate_max: string | null;
  callout_fee: string | null;
  verification_status: VerificationStatus;
  availability: "available" | "limited" | "booked";
  rating_avg: string;
  review_count: number;
  is_sample: boolean;
  listing_status: "active" | "hidden";
  trades: string[];
  regions: string[];
  suburbs: string[];
  country?: string | null;
  languages?: string[];
  work_modes?: string[];
  rate_currency?: string | null;
};

export type TradieProfile = TradieCard & {
  abn: string | null;
  licence_number: string | null;
  licence_type: string | null;
  insurance_provider: string | null;
  insurance_policy: string | null;
  insurance_expiry: string | null;
  public_liability_insurer?: string | null;
  public_liability_policy?: string | null;
  public_liability_expiry?: string | null;
  hbcf_provider?: string | null;
  hbcf_policy?: string | null;
  qualification_name?: string | null;
  qualification_number?: string | null;
  professional_indemnity_insurer?: string | null;
  professional_indemnity_policy?: string | null;
  compliance_notes: string;
  owner_name: string;
  owner_email: string;
};

export type Job = {
  id: string;
  customer_id: string;
  title: string;
  trade_slug: string;
  suburb: string;
  region: string;
  country?: string | null;
  timezone?: string | null;
  work_mode?: string | null;
  currency?: string | null;
  description: string;
  budget_min: string | null;
  budget_max: string | null;
  urgency: "flexible" | "this_week" | "urgent";
  status: JobStatus;
  booked_quote_id: string | null;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
  customer_name?: string;
  quote_count?: number;
};

export type Quote = {
  id: string;
  job_id: string;
  tradie_id: string;
  price: string;
  timeframe: string;
  scope_notes: string;
  line_items: { label: string; amount: number }[];
  status: "submitted" | "accepted" | "declined" | "withdrawn";
  is_sample: boolean;
  created_at: string;
  business_name?: string;
  verification_status?: VerificationStatus;
  rating_avg?: string;
  tradie_user_id?: string;
  abn?: string | null;
  licence_type?: string | null;
  licence_number?: string | null;
  public_liability_insurer?: string | null;
  public_liability_policy?: string | null;
  hbcf_provider?: string | null;
  hbcf_policy?: string | null;
  qualification_name?: string | null;
  qualification_number?: string | null;
  professional_indemnity_insurer?: string | null;
  professional_indemnity_policy?: string | null;
};

export type Message = {
  id: string;
  job_id: string;
  sender_id: string;
  tradie_user_id: string;
  body: string;
  created_at: string;
  sender_name?: string;
};

export type Review = {
  id: string;
  job_id: string;
  customer_id: string;
  tradie_id: string;
  rating: number;
  comment: string;
  created_at: string;
  customer_name?: string;
};
