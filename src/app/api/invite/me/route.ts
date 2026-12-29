import { withUser } from "@/lib/api";
import { referralDashboard } from "@/lib/invite-referrals";
import { jsonOk } from "@/lib/validate";

export async function GET() {
  return withUser(async (user) => jsonOk(await referralDashboard(user.id)));
}
