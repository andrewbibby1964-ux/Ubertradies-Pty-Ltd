import { getDailyFxRates } from "@/lib/fx/rates";
import { STRIPE_CURRENCIES } from "@/lib/fx/currencies";
import { jsonOk } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  const table = await getDailyFxRates();
  return jsonOk({
    base: "AUD",
    asOf: table.asOf,
    source: table.source,
    currencies: STRIPE_CURRENCIES,
    rates: table.rates,
  });
}
