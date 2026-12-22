import { PUBLIC_ROADMAP } from "@/lib/constants";

export function LaunchRoadmap() {
  return (
    <ol className="grid gap-3 md:grid-cols-3">
      {PUBLIC_ROADMAP.map((step, index) => (
        <li key={step.id} className="card p-4">
          <p className="text-sm font-semibold text-[var(--forest)]">
            {String(index + 1).padStart(2, "0")} · {step.status === "live" ? "Live now" : step.status === "next" ? "Next" : "Later"}
          </p>
          <p className="mt-2 font-semibold leading-6">{step.label}</p>
        </li>
      ))}
    </ol>
  );
}
