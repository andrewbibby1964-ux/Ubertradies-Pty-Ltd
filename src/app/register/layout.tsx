import { PublicJsonLd } from "@/components/PublicJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Create an account",
  description:
    "Register on Uber Tradies as a customer who needs work done, or as a provider listing a lawful skill, trade, profession, training service, or business.",
  path: "/register",
});

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Register", path: "/register" }]} />
      {children}
    </>
  );
}
