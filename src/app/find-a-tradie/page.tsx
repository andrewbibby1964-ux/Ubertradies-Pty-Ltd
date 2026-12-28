import { AudienceLandingView } from "@/components/AudienceLandingView";
import { audienceLandingByPath, audienceLandingJsonLd, audienceLandingMetadata } from "@/lib/audience-landings";

const landing = audienceLandingByPath("/find-a-tradie")!;

export const metadata = audienceLandingMetadata(landing);

export default function FindATradiePage() {
  return <AudienceLandingView landing={landing} jsonLd={audienceLandingJsonLd(landing)} />;
}
