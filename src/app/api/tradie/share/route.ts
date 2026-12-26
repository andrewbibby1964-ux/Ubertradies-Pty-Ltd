import { withRole } from "@/lib/api";
import { referralStats } from "@/lib/founding-register";
import { foundingProfilePath, shareProfileUrl } from "@/lib/founding";
import { getTradieByUserId } from "@/lib/queries";
import { jsonOk } from "@/lib/validate";

export async function GET() {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    const stats = await referralStats(user.id);
    return jsonOk({
      profileId: profile?.id ?? null,
      businessName: profile?.business_name ?? user.name,
      foundingMember: profile?.founding_member ?? false,
      referralCode: stats.referralCode,
      referralCount: stats.referralCount,
      bonusCredits: stats.bonusCredits,
      remainingAwards: stats.remainingAwards,
      path: profile ? foundingProfilePath(profile.id, stats.referralCode) : null,
      url: profile ? shareProfileUrl(profile.id, stats.referralCode) : null,
    });
  });
}
