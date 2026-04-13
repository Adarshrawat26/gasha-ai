"use client";

import { useState, useMemo, useEffect } from "react";
import ArchitectureCard from "@/components/ArchitectureCard";
import PhaseCard from "@/components/PhaseCard";
import InfraPanel from "@/components/InfraPanel";
import {
  analyzeProjectInput,
  recommendArchitecture,
  generateExecutionPlan,
  getInfraDetails,
  type ProjectInput,
  type ProjectStatus,
  type ExecutionPhase,
} from "@/lib/ctoEngine";
import type { AIAnalysisResponse } from "@/lib/validation";

const statusOptions: ProjectStatus[] = ["MVP", "Scaling", "Planning"];
const productTypes = ["saas", "marketplace", "content", "ecommerce", "api", "other"];
const budgetLevels = ["low", "medium", "high"] as const;

export default function ProjectOverviewPage() {
  const [projectTitle, setProjectTitle] = useState("My Startup MVP");
  const [description, setDescription] = useState(
    "A B2B SaaS platform that helps teams streamline workflow automation and reporting."
  );
  const [status, setStatus] = useState<ProjectStatus>("MVP");

  // Engine input state
  const [engineInput, setEngineInput] = useState<ProjectInput>({
    productType: "saas",
    expectedUsers: 5000,
    teamSize: 1,
    timelineMonths: 3,
    budgetLevel: "low",
  });

  // AI-generated execution plan state
  const [aiExecutionPlan, setAiExecutionPlan] = useState<AIAnalysisResponse | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [useAI, setUseAI] = useState(false);

  // Run decision engine (deterministic, client-side)
  const { analysis, architecture, phases: fallbackPhases, infra } = useMemo(() => {
    const analysis = analyzeProjectInput(engineInput);
    const architecture = recommendArchitecture(analysis);
    const phases = generateExecutionPlan(analysis);
    const infra = getInfraDetails(analysis, architecture);
    return { analysis, architecture, phases, infra };
  }, [engineInput]);

  const updateEngineInput = (key: keyof ProjectInput, value: string | number) => {
    setEngineInput((prev) => ({ ...prev, [key]: value }));
  };

  // Fetch AI-generated execution plan
  const fetchAIExecutionPlan = async () => {
    setIsLoadingAI(true);
    setAiError(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        // Check if it's a configuration error
        if (responseData.isConfigError) {
          throw new Error("OpenAI API key not configured. Please add your API key to .env.local and restart the server.");
        }
        throw new Error(responseData.error || "API request failed");
      }

      const data: AIAnalysisResponse = responseData;
      setAiExecutionPlan(data);
      setUseAI(true);
    } catch (error: any) {
      console.error("AI fetch error:", error);
      setAiError(error.message);
      setUseAI(false);
    } finally {
      setIsLoadingAI(false);
    }
  };

  // Determine which phases to display
  const displayPhases: ExecutionPhase[] = useAI && aiExecutionPlan
    ? aiExecutionPlan.executionPhases
    : fallbackPhases;

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header section */}
      <div className="space-y-4">
        <input
          type="text"
          value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          className="w-full bg-transparent text-2xl font-bold text-white placeholder:text-muted focus:outline-none focus:ring-0 border-b border-transparent hover:border-border focus:border-accent transition-colors pb-2"
          placeholder="Project Title"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full resize-none rounded-lg border border-border bg-surface px-4 py-3 text-sm text-muted placeholder:text-muted/60 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          placeholder="Short product description..."
        />
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">
            Status
          </span>
          <div className="flex gap-2">
            {statusOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setStatus(opt)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  status === opt
                    ? "bg-accent/20 text-accent border border-accent/50"
                    : "bg-surface border border-border text-muted hover:text-white"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Project Input (feeds decision engine) */}
      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Project Input
        </h2>
        <p className="mb-4 text-sm text-muted">
          Adjust these parameters to drive architecture and execution recommendations.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-muted">
              Product Type
            </label>
            <select
              value={String(engineInput.productType ?? "saas")}
              onChange={(e) => updateEngineInput("productType", e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            >
              {productTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-muted">
              Expected Users
            </label>
            <input
              type="number"
              min={0}
              value={engineInput.expectedUsers ?? 5000}
              onChange={(e) =>
                updateEngineInput("expectedUsers", e.target.value ? parseInt(e.target.value, 10) : 0)
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-muted">
              Team Size
            </label>
            <input
              type="number"
              min={0}
              value={engineInput.teamSize ?? 1}
              onChange={(e) =>
                updateEngineInput("teamSize", e.target.value ? parseInt(e.target.value, 10) : 0)
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-muted">
              Timeline (months)
            </label>
            <input
              type="number"
              min={0}
              value={engineInput.timelineMonths ?? 3}
              onChange={(e) =>
                updateEngineInput(
                  "timelineMonths",
                  e.target.value ? parseInt(e.target.value, 10) : 0
                )
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-muted">
              Budget Level
            </label>
            <select
              value={String(engineInput.budgetLevel ?? "low")}
              onChange={(e) => updateEngineInput("budgetLevel", e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            >
              {budgetLevels.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={fetchAIExecutionPlan}
            disabled={isLoadingAI}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoadingAI ? "Generating AI Plan..." : "Generate AI Execution Plan"}
          </button>
          {useAI && (
            <button
              onClick={() => setUseAI(false)}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-white hover:bg-surface-elevated transition-colors"
            >
              Use Rule-Based Plan
            </button>
          )}
        </div>
        {aiError && (
          <div className="mt-3 rounded-lg border border-yellow-500/50 bg-yellow-500/10 px-4 py-3">
            <p className="text-sm font-medium text-yellow-400 mb-2">
              {aiError}
            </p>
            {aiError.includes("API key not configured") && (
              <div className="text-xs text-yellow-400/80 space-y-1">
                <p>To enable AI features:</p>
                <ol className="list-decimal list-inside pl-2 space-y-1">
                  <li>Get an API key from <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="underline hover:text-yellow-300">OpenAI</a></li>
                  <li>Add it to <code className="bg-background/50 px-1 rounded">.env.local</code>: <code className="bg-background/50 px-1 rounded">OPENAI_API_KEY=sk-...</code></li>
                  <li>Restart the dev server</li>
                </ol>
                <p className="mt-2 text-yellow-300">💡 The app works great without AI using rule-based execution plans!</p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Architecture Recommendation (rule-based) */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">
          Architecture Recommendation
        </h2>
        <ArchitectureCard data={architecture} />
      </section>

      {/* Execution Plan (AI or rule-based) */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            Execution Plan
          </h2>
          {useAI && (
            <span className="rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-accent">
              AI-Generated
            </span>
          )}
        </div>
        <div className="space-y-3">
          {displayPhases.map((phase) => (
            <PhaseCard key={phase.id} phase={phase} />
          ))}
        </div>
      </section>

      {/* AI Additional Sections */}
      {useAI && aiExecutionPlan && (
        <>
          <section className="rounded-xl border border-border bg-surface p-6">
            <h3 className="mb-4 text-lg font-semibold text-white">
              Dev Workflow
            </h3>
            <div className="space-y-4">
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-muted">
                  Daily Routine
                </span>
                <ul className="mt-2 space-y-1 pl-4 list-disc text-sm text-muted">
                  {aiExecutionPlan.devWorkflow.dailyRoutine.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-muted">
                  Weekly Milestones
                </span>
                <ul className="mt-2 space-y-1 pl-4 list-disc text-sm text-muted">
                  {aiExecutionPlan.devWorkflow.weeklyMilestones.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-muted">
                  Toolchain
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {aiExecutionPlan.devWorkflow.toolchain.map((tool) => (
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
          </section>

          <section className="rounded-xl border border-border bg-surface p-6">
            <h3 className="mb-4 text-lg font-semibold text-white">
              Folder Structure
            </h3>
            <div className="space-y-2">
              {aiExecutionPlan.folderStructure.map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <code className="flex-shrink-0 rounded bg-background px-2 py-1 text-xs text-accent">
                    {item.path}
                  </code>
                  <span className="text-sm text-muted">{item.description}</span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Infra Panel (rule-based) */}
      <section>
        <InfraPanel data={infra} />
      </section>
    </div>
  );
}
