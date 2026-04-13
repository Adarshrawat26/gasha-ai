"use client";

import { useState } from "react";
import type { ExecutionPhase } from "@/lib/ctoEngine";

interface PhaseCardProps {
  phase: ExecutionPhase;
}

export default function PhaseCard({ phase }: PhaseCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between p-6 text-left hover:bg-surface-elevated/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-elevated text-sm font-medium text-accent">
            {phase.id}
          </span>
          <div>
            <h4 className="font-semibold text-white">{phase.title}</h4>
            <p className="text-sm text-muted">{phase.estimatedTime}</p>
          </div>
        </div>
        <svg
          className={`h-5 w-5 text-muted transition-transform ${isExpanded ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isExpanded && (
        <div className="border-t border-border px-6 pb-6 pt-2 space-y-4">
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-muted">
              Objective
            </span>
            <p className="mt-1 text-sm text-muted">{phase.objective}</p>
          </div>
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-muted">
              Key Tasks
            </span>
            <ul className="mt-2 space-y-1 pl-4 list-disc text-sm text-muted">
              {phase.keyTasks.map((task, i) => (
                <li key={i}>{task}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-muted">
              Suggested AI Tools
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {phase.suggestedTools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-md bg-surface-elevated px-2 py-1 text-xs text-accent"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
