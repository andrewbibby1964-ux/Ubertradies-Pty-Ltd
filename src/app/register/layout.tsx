import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Create an account",
  description:
    "Register on Uber Tradies as a customer or as a provider listing a lawful skill, trade, profession, or business.",
  path: "/register",
  index: false,
});

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
