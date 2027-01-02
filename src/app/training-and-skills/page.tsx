import { AudienceLandingView } from "@/components/AudienceLandingView";
import { audienceLandingByPath, audienceLandingJsonLd, audienceLandingMetadata } from "@/lib/audience-landings";

const landing = audienceLandingByPath("/training-and-skills")!;

export const metadata = audienceLandingMetadata(landing);

export default function TrainingAndSkillsPage() {
  return <AudienceLandingView landing={landing} jsonLd={audienceLandingJsonLd(landing)} />;
}
