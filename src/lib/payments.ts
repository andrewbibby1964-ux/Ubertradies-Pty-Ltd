import { sqlOne, withTransaction } from "./db";
import { paymentIntentId, retrieveCheckoutSession, stripeConfigured } from "./stripe";

export type Payment = {
  id: string;
  job_id: string;
  quote_id: string;
  customer_id: string;
  amount_cents: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "cancelled";
  payout_status: "held" | "ready" | "paid";
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  created_at: string;
  paid_at: string | null;
};

export function amountCents(price: string | number): number {
  const value = typeof price === "number" ? price : Number(price);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round(value * 100);
}

export async function getPaymentForJob(jobId: string): Promise<Payment | null> {
  return sqlOne<Payment>(
    `select * from payments where job_id = $1 order by created_at desc limit 1`,
    [jobId],
  );
}

export async function getPendingPaymentForJob(jobId: string): Promise<Payment | null> {
  return sqlOne<Payment>(
    `select * from payments where job_id = $1 and status = 'pending' order by created_at desc limit 1`,
    [jobId],
  );
}

export async function cancelPendingPayment(paymentId: string): Promise<void> {
  await sqlOne(
    `update payments set status = 'cancelled' where id = $1 and status = 'pending' returning id`,
    [paymentId],
  );
}

export async function claimPendingPayment(input: {
  jobId: string;
  quoteId: string;
  customerId: string;
  amountCents: number;
  currency: string;
}): Promise<Payment> {
  return withTransaction(async (query) => {
    await query(`select id from jobs where id = $1 for update`, [input.jobId]);
    const existing = (
      await query<Payment>(`select * from payments where job_id = $1 and status = 'pending' for update`, [input.jobId])
    )[0];
    if (existing) return existing;
    const inserted = await query<Payment>(
      `insert into payments (job_id, quote_id, customer_id, amount_cents, currency)
       values ($1, $2, $3, $4, $5)
       returning *`,
      [input.jobId, input.quoteId, input.customerId, input.amountCents, input.currency],
    );
    if (!inserted[0]) throw new Error("Could not start payment");
    return inserted[0];
  });
}

export async function attachCheckoutSession(paymentId: string, sessionId: string): Promise<void> {
  await sqlOne(`update payments set stripe_session_id = $2 where id = $1 and status = 'pending' returning id`, [
    paymentId,
    sessionId,
  ]);
}

export async function bookPaidQuote(paymentId: string, sessionId: string, paymentIntent: string | null): Promise<Payment | null> {
  return withTransaction(async (query) => {
    const payment = (
      await query<Payment>(`select * from payments where id = $1 for update`, [paymentId])
    )[0];
    if (!payment) return null;
    if (payment.status === "paid") return payment;

    await query(
      `update payments
       set status = 'paid', paid_at = now(), stripe_session_id = $2, stripe_payment_intent = $3
       where id = $1`,
      [payment.id, sessionId, paymentIntent],
    );
    await query(`update quotes set status = 'declined' where job_id = $1 and id <> $2 and status = 'submitted'`, [
      payment.job_id,
      payment.quote_id,
    ]);
    await query(`update quotes set status = 'accepted', accepted_at = now() where id = $1`, [payment.quote_id]);
    await query(`update jobs set status = 'Booked', booked_quote_id = $1, updated_at = now() where id = $2`, [
      payment.quote_id,
      payment.job_id,
    ]);
    return (
      await query<Payment>(`select * from payments where id = $1`, [payment.id])
    )[0] ?? null;
  });
}

export async function confirmCheckoutSession(sessionId: string, customerId?: string): Promise<Payment | null> {
  if (!stripeConfigured()) return null;
  const session = await retrieveCheckoutSession(sessionId);
  const paymentId = session.metadata?.payment_id || session.client_reference_id;
  if (!paymentId) return null;
  const payment = await sqlOne<Payment>(`select * from payments where id = $1`, [paymentId]);
  if (!payment) return null;
  if (customerId && payment.customer_id !== customerId) return null;
  if (session.payment_status !== "paid") return payment;
  if (session.amount_total != null && session.amount_total !== payment.amount_cents) return null;
  if (session.currency && session.currency !== payment.currency) return null;
  return bookPaidQuote(payment.id, session.id, paymentIntentId(session));
}
