import { CURRENT_STATUS } from "./credential-checks";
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
     from tradie_profiles p
     where ${CURRENT_STATUS} in ('Documents Submitted', 'Under Review')`,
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

  actions.push("Sample jobs are never charged. Anyone can register their skills and services for free, and posting any job is free. Live users can spend platform credits to unlock leads. Job settlements stay off-platform.");
  actions.push("Worldwide live trading is open. The Platform Services Agreement and the Privacy Policy are live.");
  actions.push("Dennis Cue answers the site phone on +61 420 112 731. Website intake stays on the secretary page.");

  const jobLine =
    openJobs.length === 0
      ? "There are no open jobs."
      : `Open jobs include ${openJobs.map((job) => `${job.title} (${job.region})`).join("; ")}.`;

  return {
    summary: `Automated operator briefing for UBERTRADIES PTY LTD. Verified live activity: ${counts.live.tradies} listed tradies, ${counts.live.openJobs} open jobs, ${counts.live.activeQuotes} active quotes, and ${counts.live.bookings} bookings. Sample / Demo records (illustrative seed data, not live activity): ${counts.sample.tradies} providers, ${counts.sample.openJobs} open jobs, ${counts.sample.activeQuotes} quotes, and ${counts.sample.bookings} bookings. ${jobLine}`,
    actions,
  };
}
