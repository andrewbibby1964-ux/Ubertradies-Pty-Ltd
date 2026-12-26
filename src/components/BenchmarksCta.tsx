import Link from "next/link";
import { T } from "@/components/T";

export function BenchmarksCta() {
  return (
    <p className="notice mt-4 leading-7">
      <Link href="/benchmarks" className="font-semibold">
        <T k="benchmarksCtaBanner" />
      </Link>
    </p>
  );
}
