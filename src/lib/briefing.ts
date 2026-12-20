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
      `${pendingCount} listing${pendingCount === 1 ? "" : "s"} ${pendingCount === 1 ? "is" : "are"} waiting for an operator document check.`,
    );
  } else {
    actions.push("No listings are waiting in Documents Submitted or Under Review.");
  }

  if (urgent > 0) {
    actions.push(`${urgent} open job${urgent === 1 ? "" : "s"} marked urgent. Review the job thread.`);
  }

  actions.push("Sample jobs are never charged. Live bookings use Stripe Checkout in the market currency when payments are connected. Tradie payouts stay held.");
  actions.push("Live trading launched first in NSW, then Australia, New Zealand, the United Kingdom, Canada, the United States, and listed world markets. Terms of Use and the Privacy Policy are live.");
  actions.push("No phone line is connected. Website intake stays on the secretary page.");

  const jobLine =
    openJobs.length === 0
      ? "There are no open jobs."
      : `Open jobs include ${openJobs.map((job) => `${job.title} (${job.region})`).join("; ")}.`;

  return {
    summary: `Automated operator briefing for UBERTRADIES PTY LTD. ${counts.tradies} listed tradies, ${counts.openJobs} open jobs, ${counts.activeQuotes} active quotes, and ${counts.bookings} bookings. ${jobLine}`,
    actions,
  };
}
