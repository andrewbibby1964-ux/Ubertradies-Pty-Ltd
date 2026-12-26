import Link from "next/link";
import { T } from "@/components/T";
import { getCurrentUser } from "@/lib/auth";
import { canViewTradiePricing } from "@/lib/tradie-access";

export async function BenchmarksCta() {
  if (!canViewTradiePricing(await getCurrentUser())) return null;
  return (
    <p className="notice mt-4 leading-7">
      <Link href="/benchmarks" className="font-semibold">
        <T k="benchmarksCtaBanner" />
      </Link>
    </p>
  );
}
