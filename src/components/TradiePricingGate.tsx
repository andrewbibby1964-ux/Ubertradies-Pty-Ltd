import { getCurrentUser } from "@/lib/auth";
import { canViewTradiePricing } from "@/lib/tradie-access";
import { TradiePricingPrompt } from "./TradiePricingPrompt";

export async function TradiePricingGate({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (canViewTradiePricing(user)) return children;
  return (
    <div className="shell py-10 max-w-3xl">
      <TradiePricingPrompt />
    </div>
  );
}
