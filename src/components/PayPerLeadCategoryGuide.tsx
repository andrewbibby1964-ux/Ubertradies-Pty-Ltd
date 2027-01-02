"use client";

import { applyLeadPackBuyerDiscount } from "@/lib/credits";
import { T } from "@/components/T";
import { useI18n } from "@/components/I18nProvider";

const ROWS = [
  { category: "payPerLeadCatCleaning", rate: "payPerLeadRateCleaning", min: 4, max: 18 },
  { category: "payPerLeadCatHandyman", rate: "payPerLeadRateHandyman", min: 6, max: 25 },
  { category: "payPerLeadCatTrades", rate: "payPerLeadRateTrades", min: 12, max: 38 },
  { category: "payPerLeadCatSpecialist", rate: "payPerLeadRateSpecialist", min: 28, max: 65 },
  { category: "payPerLeadCatOutdoor", rate: "payPerLeadRateOutdoor", min: 28, max: 78 },
  { category: "payPerLeadCatMajor", rate: "payPerLeadRateMajor", min: 42, max: 95 },
  {
    category: "payPerLeadCatProfessional",
    rate: "payPerLeadRateProfessional",
    min: 15,
    max: 45,
    majorMin: 45,
    majorMax: 85,
  },
] as const;

function formatAudRange(min: number, max: number): string {
  const money = (value: number) => `A$${Number.isInteger(value) ? value : value.toFixed(2)}`;
  return `${money(min)} – ${money(max)}`;
}

export function PayPerLeadCategoryGuide() {
  const { t } = useI18n();
  return (
    <section className="grid gap-3" id="pay-per-lead-guide">
      <h3 className="text-xl">
        <T k="payPerLeadGuideTitle" />
      </h3>
      <p className="muted leading-7">
        <T k="payPerLeadGuideLead" />
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-left">
              <th className="py-2 pr-4 font-semibold">
                <T k="payPerLeadGuideCategory" />
              </th>
              <th className="py-2 pr-4 font-semibold whitespace-nowrap">
                <T k="payPerLeadGuideRate" />
              </th>
              <th className="py-2 pl-2 font-semibold">
                <T k="payPerLeadGuidePackRate" />
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.category} className="border-b border-[var(--line)]">
                <td className="py-2 pr-4 leading-6">
                  <T k={row.category} />
                </td>
                <td className="py-2 pr-4 leading-6">
                  <T k={row.rate} />
                </td>
                <td className="py-2 pl-2 leading-6">
                  {"majorMin" in row
                    ? `${formatAudRange(applyLeadPackBuyerDiscount(row.min), applyLeadPackBuyerDiscount(row.max))} (${t("payPerLeadStandardLabel")}) / ${formatAudRange(applyLeadPackBuyerDiscount(row.majorMin), applyLeadPackBuyerDiscount(row.majorMax))} (${t("payPerLeadMajorLabel")})`
                    : formatAudRange(applyLeadPackBuyerDiscount(row.min), applyLeadPackBuyerDiscount(row.max))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="leading-7">
        <T k="leadPackBuyerDiscountNote" />
      </p>
      <p className="leading-7">
        <T k="payPerLeadGuideNote" />
      </p>
    </section>
  );
}
