
import { z } from "zod";

export const AgentStatusSchema = z.enum([
  "completed",
  "partial",
  "failed",
  "needs_review",
]);

export const AgentHandoffSchema = z.object({
  taskId: z.string().min(1),

  agentName: z.string().min(1),

  evidenceRefs: z.array(z.string()),

  findings: z.array(
    z.object({
      type: z.string(),
      description: z.string(),
      severity: z.enum([
        "low",
        "medium",
        "high",
        "critical",
      ]),
      confidence: z.number().min(0).max(1),
      evidenceRefs: z.array(z.string()),
    })
  ),

  recommendation: z.object({
    action: z.string(),
    rationale: z.string(),
    priority: z.enum([
      "low",
      "medium",
      "high",
      "critical",
    ]),
  }),

  confidence: z.number().min(0).max(1),

  constraints: z.array(z.string()),

  status: AgentStatusSchema,

  nextAction: z.string(),
});

export function validateHandoff(data) {
  return AgentHandoffSchema.parse(data);
}
