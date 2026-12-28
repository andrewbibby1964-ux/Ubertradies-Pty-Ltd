import { AudienceLandingView } from "@/components/AudienceLandingView";
import { audienceLandingByPath, audienceLandingJsonLd, audienceLandingMetadata } from "@/lib/audience-landings";

const landing = audienceLandingByPath("/professional-services")!;

export const metadata = audienceLandingMetadata(landing);

export default function ProfessionalServicesPage() {
  return <AudienceLandingView landing={landing} jsonLd={audienceLandingJsonLd(landing)} />;
}
