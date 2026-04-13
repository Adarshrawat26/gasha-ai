import { NextRequest, NextResponse } from "next/server";
import { getOpenAI } from "@/lib/openai";
import { validateAIResponse } from "@/lib/validation";
import type { ProjectAnalysis } from "@/lib/ctoEngine";

const SYSTEM_PROMPT = `You are a technical advisor helping CTOs plan software projects.

CRITICAL: You MUST respond with ONLY valid JSON. No markdown, no code blocks, no explanations.

Your response must match this exact structure:
{
  "executionPhases": [
    {
      "id": "1",
      "title": "Phase Title",
      "objective": "Clear objective statement",
      "keyTasks": ["task1", "task2", "task3"],
      "suggestedTools": ["tool1", "tool2"],
      "estimatedTime": "1-2 weeks"
    }
  ],
  "devWorkflow": {
    "dailyRoutine": ["morning standup", "focus blocks", "code reviews"],
    "weeklyMilestones": ["week 1: setup", "week 2: core features"],
    "toolchain": ["git", "docker", "CI/CD"]
  },
  "folderStructure": [
    {
      "path": "src/components",
      "description": "Reusable UI components"
    },
    {
      "path": "src/lib",
      "description": "Shared utilities and helpers"
    }
  ]
}

Rules:
- Return 3-5 execution phases based on timeline
- Keep tasks actionable and specific
- Suggest modern, proven tools
- Adapt folder structure to the tech stack
- Be concise and practical`;

async function callOpenAI(
  analysis: ProjectAnalysis,
  attempt: number = 1
): Promise<any> {
  const openai = getOpenAI();
  
  const userPrompt = `Project details:
- Product Type: ${analysis.productType}
- Expected Users: ${analysis.expectedUsers}
- Team Size: ${analysis.teamSize}
- Timeline: ${analysis.timelineMonths} months
- Budget Level: ${analysis.budgetLevel}

Generate a detailed execution plan with phases, dev workflow, and folder structure.
Return ONLY valid JSON, no other text.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.7,
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response from OpenAI");
  }

  return JSON.parse(content);
}

export async function POST(request: NextRequest) {
  try {
    // Check if API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { 
          error: "OpenAI API key not configured. Add OPENAI_API_KEY to .env.local",
          isConfigError: true 
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { analysis } = body as { analysis: ProjectAnalysis };

    if (!analysis) {
      return NextResponse.json(
        { error: "Missing analysis data" },
        { status: 400 }
      );
    }

    // First attempt
    let rawResponse = await callOpenAI(analysis, 1);
    let validatedResponse = validateAIResponse(rawResponse);

    // Retry once if validation fails
    if (!validatedResponse) {
      console.warn("First attempt failed validation, retrying...");
      rawResponse = await callOpenAI(analysis, 2);
      validatedResponse = validateAIResponse(rawResponse);
    }

    // If still invalid, return error
    if (!validatedResponse) {
      return NextResponse.json(
        {
          error: "AI response validation failed after retry",
          rawResponse,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(validatedResponse);
  } catch (error: any) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
