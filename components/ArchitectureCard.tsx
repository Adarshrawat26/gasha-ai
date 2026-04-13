"use client";

import { useState } from "react";
import type { ArchitectureRecommendation } from "@/lib/ctoEngine";

interface ArchitectureCardProps {
  data: ArchitectureRecommendation;
}

export default function ArchitectureCard({ data }: ArchitectureCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <h3 className="mb-4 text-lg font-semibold text-white">
        Architecture Recommendation
      </h3>

      <div className="space-y-4">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-muted">
            Architecture Type
          </span>
          <p className="mt-1 text-white">{data.architectureType}</p>
        </div>
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-muted">
            Database Choice
          </span>
          <p className="mt-1 text-white">{data.databaseChoice}</p>
        </div>
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-muted">
            Hosting Choice
          </span>
          <p className="mt-1 text-white">{data.hostingChoice}</p>
        </div>
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-muted">
            Reasoning
          </span>
          <p className="mt-1 text-sm text-muted leading-relaxed">
            {data.reasoning}
          </p>
        </div>

        {/* Expandable tradeoffs */}
        <div className="border-t border-border pt-4">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex w-full items-center justify-between text-sm font-medium text-accent hover:text-accent/80 transition-colors"
          >
            <span>Tradeoffs</span>
            <svg
              className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {isExpanded && (
            <ul className="mt-3 space-y-2 pl-4 list-disc text-sm text-muted">
              {data.tradeoffs.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
