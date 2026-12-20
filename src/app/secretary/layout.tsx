import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Secretary",
  description:
    "Ask the Uber Tradies secretary marketplace questions or draft a job from a short description. No phone line is connected.",
  path: "/secretary",
});

export default function SecretaryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
