import type { InfraDetails } from "@/lib/ctoEngine";

interface InfraPanelProps {
  data: InfraDetails;
}

export default function InfraPanel({ data }: InfraPanelProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <h3 className="mb-4 text-lg font-semibold text-white">
        Infrastructure
      </h3>

      {/* Placeholder diagram */}
      <div className="mb-6 flex h-40 items-center justify-center rounded-lg border border-dashed border-border bg-background/50">
        <span className="text-sm text-muted">Infrastructure diagram placeholder</span>
      </div>

      <div className="space-y-4">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-muted">
            Estimated Monthly Cost
          </span>
          <p className="mt-1 text-white font-medium">{data.estimatedMonthlyCost}</p>
        </div>
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-muted">
            Scalability Notes
          </span>
          <ul className="mt-2 space-y-1 pl-4 list-disc text-sm text-muted">
            {data.scalabilityNotes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
