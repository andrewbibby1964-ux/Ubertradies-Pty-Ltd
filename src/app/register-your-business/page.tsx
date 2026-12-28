import { AudienceLandingView } from "@/components/AudienceLandingView";
import { audienceLandingByPath, audienceLandingJsonLd, audienceLandingMetadata } from "@/lib/audience-landings";

const landing = audienceLandingByPath("/register-your-business")!;

export const metadata = audienceLandingMetadata(landing);

export default function RegisterYourBusinessPage() {
  return <AudienceLandingView landing={landing} jsonLd={audienceLandingJsonLd(landing)} />;
}
