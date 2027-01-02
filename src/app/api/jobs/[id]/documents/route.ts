import { clientIp, rateLimit, readJson, TOO_MANY_REQUESTS, withUser } from "@/lib/api";
import { FAIR_TRADING_CONTRACTS, buildingContractForJob, fairTradingContractForAmount } from "@/lib/building-contracts";
import { sql } from "@/lib/db";
import { cleanStagePayments, isJobDocumentKind, stagePaymentTotal } from "@/lib/quote-documents";
import { canAccessJob, getJob, getTradieByUserId, listDocumentsForJob } from "@/lib/queries";
import { cleanMultiline, cleanText, jsonError, jsonOk, optionalNumber } from "@/lib/validate";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    const profile = user.role === "tradie" ? await getTradieByUserId(user.id) : null;
    if (!(await canAccessJob(job, user.id, user.role, profile?.id))) {
      return jsonError("You do not have access to this job", 403);
    }
    return jsonOk({ documents: await listDocumentsForJob(job.id) });
  });
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const ip = clientIp(request);
    if (!(await rateLimit(`job-document:${user.id}`, 12, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!(await rateLimit(`job-document-ip:${ip}`, 16, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (user.role !== "tradie") return jsonError("Only the quoting provider can issue this form.", 403);
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Create your profile before issuing a form.", 400);
    if (job.status !== "Booked" && job.status !== "In Progress" && job.status !== "Completed") {
      return jsonError("Contract, stage payment, and invoice forms can be issued after the quote is accepted.");
    }
    const quote = await sql<{ id: string; price: string; timeframe: string; scope_notes: string; stage_payments: unknown }>(
      `select id, price::text as price, timeframe, scope_notes, stage_payments from quotes where id = $1 and job_id = $2 and tradie_id = $3`,
      [job.booked_quote_id, job.id, profile.id],
    );
    if (!quote[0]) return jsonError("Only the accepted provider can issue forms for this job.", 403);

    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    if (!isJobDocumentKind(body.kind)) return jsonError("Choose a contract, stage payment form, or invoice form.");
    const amount = optionalNumber(body.amount) ?? Number(quote[0].price);
    if (!amount || amount <= 0) return jsonError("Enter the amount for this form.");
    const notes = cleanMultiline(body.notes, 2000);
    const stages = cleanStagePayments(body.stages);
    const rule = buildingContractForJob({
      trade: job.trade_slug,
      amount,
      budgetMin: job.budget_min ? Number(job.budget_min) : null,
      budgetMax: job.budget_max ? Number(job.budget_max) : null,
      country: job.country,
      region: job.region,
      propertyKind: job.property_kind,
    });
    if (body.kind === "stage_payment" && stages.length < 2) {
      return jsonError("Add at least two stage payments. The full amount does not have to be paid at the front.");
    }
    if (body.kind === "stage_payment" && Math.abs(stagePaymentTotal(stages) - amount) > 0.01) {
      return jsonError("Stage payments must add up to the form amount.");
    }
    if (body.kind === "contract" && rule.needsStageSchedule && stages.length < 2) {
      return jsonError("This building contract needs a progress payment schedule with at least two stages.");
    }
    if (body.kind === "contract" && stages.length > 0 && Math.abs(stagePaymentTotal(stages) - amount) > 0.01) {
      return jsonError("Contract stage payments must add up to the contract price.");
    }
    const fairTrading = fairTradingContractForAmount(amount);
    const details =
      body.kind === "contract"
        ? {
            customerName: job.customer_name || "Client",
            providerLegalName: profile.legal_name || profile.business_name,
            licenceNumber: profile.licence_number || "",
            abn: profile.abn || "",
            workDescription: cleanMultiline(body.workDescription, 2000) || quote[0].scope_notes || job.description,
            timeframe: cleanText(body.timeframe, 80) || quote[0].timeframe,
            contractName: rule.contractName,
            ruleSummary: rule.summary,
            coolingOff: rule.coolingOff,
            officialUrl: rule.officialUrl,
            officialContractUrl: rule.jurisdiction === "New South Wales" ? fairTrading.href : rule.officialContractUrl,
            authority: rule.authority,
            contractStyle: "fair_trading",
            consumerGuideUrl: FAIR_TRADING_CONTRACTS.consumerGuide,
            ownerChecklistUrl: FAIR_TRADING_CONTRACTS.ownerChecklist,
          }
        : {};
    const documentNumber =
      cleanText(body.documentNumber, 40) ||
      `${body.kind === "invoice" ? "INV" : body.kind === "contract" ? "CON" : "STG"}-${Date.now().toString().slice(-8)}`;
    const rows = await sql(
      `insert into job_documents (job_id, quote_id, tradie_id, kind, document_number, amount, notes, stages, details)
       values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb)
       returning *`,
      [job.id, quote[0].id, profile.id, body.kind, documentNumber, amount, notes, JSON.stringify(stages), JSON.stringify(details)],
    );
    return jsonOk({ document: rows[0] }, 201);
  });
}
