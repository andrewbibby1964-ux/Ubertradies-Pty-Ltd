import { sql, sqlOne } from "./db";
import { marketplaceCounts } from "./queries";

export type OperatorBriefing = {
  summary: string;
  actions: string[];
};

export async function buildOperatorBriefing(): Promise<OperatorBriefing> {
  const counts = await marketplaceCounts();
  const pending = await sqlOne<{ n: string }>(
    `select count(*)::text as n
     from tradie_profiles
     where verification_status in ('Documents Submitted', 'Under Review')`,
  );
  const openJobs = await sql<{ title: string; region: string; urgency: string }>(
    `select title, region, urgency
     from jobs
     where status in ('Open', 'Quoted')
     order by case urgency when 'urgent' then 0 when 'this_week' then 1 else 2 end, updated_at desc
     limit 5`,
  );
  const pendingCount = Number(pending?.n ?? 0);
  const urgent = openJobs.filter((job) => job.urgency === "urgent").length;
  const actions: string[] = [];

  if (pendingCount > 0) {
    actions.push(
      `${pendingCount} sample listing${pendingCount === 1 ? "" : "s"} ${pendingCount === 1 ? "is" : "are"} waiting for an operator document check.`,
    );
  } else {
    actions.push("No sample listings are waiting in Documents Submitted or Under Review.");
  }

  if (urgent > 0) {
    actions.push(`${urgent} open sample job${urgent === 1 ? "" : "s"} marked urgent. Review the job thread before any later live matching.`);
  }

  actions.push("Sample jobs are never charged. Non-sample bookings use Stripe when the keys are connected. Tradie payouts stay held.");
  actions.push("The public internet listing stays closed. The global catalogue is open for private/team testing only. Terms and Privacy remain drafts.");
  actions.push("No phone line is connected. Website intake stays on the secretary page.");

  const jobLine =
    openJobs.length === 0
      ? "There are no open sample jobs."
      : `Open sample jobs include ${openJobs.map((job) => `${job.title} (${job.region})`).join("; ")}.`;

  return {
    summary: `Automated operator briefing for UBERTRADIES PTY LTD. ${counts.tradies} sample tradies, ${counts.openJobs} open sample jobs, ${counts.activeQuotes} active sample quotes, and ${counts.bookings} sample bookings. ${jobLine}`,
    actions,
  };
}
