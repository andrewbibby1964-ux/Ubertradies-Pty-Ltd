import {
  PAY_PER_LEAD_COMPARISON_BASIS,
  PAY_PER_LEAD_VS_BIG_LEAD_SITES,
} from "@/lib/lead-cost-comparison";

export function LeadCostComparisonNote({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <p className="leading-7">{PAY_PER_LEAD_VS_BIG_LEAD_SITES}</p>
      <p className="muted mt-2 text-sm leading-6">{PAY_PER_LEAD_COMPARISON_BASIS}</p>
    </div>
  );
}
