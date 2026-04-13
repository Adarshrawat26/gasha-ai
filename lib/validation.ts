import { z } from "zod";

// Zod schemas for validation
export const ExecutionPhaseSchema = z.object({
  id: z.string(),
  title: z.string(),
  objective: z.string(),
  keyTasks: z.array(z.string()),
  suggestedTools: z.array(z.string()),
  estimatedTime: z.string(),
});

export const DevWorkflowSchema = z.object({
  dailyRoutine: z.array(z.string()),
  weeklyMilestones: z.array(z.string()),
  toolchain: z.array(z.string()),
});

export const FolderStructureSchema = z.object({
  path: z.string(),
  description: z.string(),
});

export const AIAnalysisResponseSchema = z.object({
  executionPhases: z.array(ExecutionPhaseSchema),
  devWorkflow: DevWorkflowSchema,
  folderStructure: z.array(FolderStructureSchema),
});

export type AIAnalysisResponse = z.infer<typeof AIAnalysisResponseSchema>;

/**
 * Validates JSON response from OpenAI.
 * Returns parsed data if valid, null otherwise.
 */
export function validateAIResponse(data: unknown): AIAnalysisResponse | null {
  try {
    return AIAnalysisResponseSchema.parse(data);
  } catch (error) {
    console.error("Validation error:", error);
    return null;
  }
}
