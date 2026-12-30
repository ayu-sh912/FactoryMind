
import {
  MaintenanceInputSchema,
} from "./maintenanceSchema.js";

import {
  analyzeMaintenanceRisk,
} from "./riskAnalyzer.js";

import {
  validateHandoff,
} from "../shared/handoffSchema.js";

const AGENT_NAME =
  "predictive_maintenance_agent";

function buildRecommendation(risk) {
  if (risk.riskLevel === "critical") {
    return {
      action: "request_urgent_maintenance_review",
      rationale:
        "Critical condition requires human review " +
        "before further operational decisions.",
      priority: "critical",
    };
  }

  if (risk.incompleteData) {
    return {
      action: "request_missing_maintenance_data",
      rationale:
        "Available evidence is insufficient " +
        "for a reliable maintenance decision.",
      priority: risk.riskLevel,
    };
  }

  if (risk.riskLevel === "high") {
    return {
      action: "plan_priority_inspection",
      rationale:
        "Elevated maintenance risk requires " +
        "diagnostic inspection and scheduling review.",
      priority: "high",
    };
  }

  if (risk.riskLevel === "medium") {
    return {
      action: "schedule_preventive_maintenance",
      rationale:
        "Maintenance indicators suggest " +
        "preventive review is appropriate.",
      priority: "medium",
    };
  }

  return {
    action: "continue_routine_maintenance",
    rationale:
      "Available evidence indicates low maintenance risk.",
    priority: "low",
  };
}

export function createPredictiveMaintenanceAgent({
  maintenanceTool,
} = {}) {
  return {
    async execute(rawInput) {
      let input;

      try {
        if (maintenanceTool) {
          const toolResult = await maintenanceTool({
            machineId: rawInput.machineId,
            taskId: rawInput.taskId,
          });

          input = MaintenanceInputSchema.parse({
            ...rawInput,

            operatingHours:
              toolResult.operatingHours,

            hoursSinceLastMaintenance:
              toolResult.hoursSinceLastMaintenance,

            maintenanceIntervalHours:
              toolResult.maintenanceIntervalHours,

            maintenanceHistory:
              toolResult.maintenanceHistory,

            evidenceRefs:
              toolResult.evidenceRefs,
          });
        } else {
          input =
            MaintenanceInputSchema.parse(rawInput);
        }
      } catch (error) {
        // Invalid caller inputs should fail validation.
        if (!maintenanceTool) {
          throw error;
        }

        // Never fabricate missing operational data.
        return validateHandoff({
          taskId: rawInput.taskId,

          agentName: AGENT_NAME,

          evidenceRefs: [],

          findings: [],

          recommendation: {
            action: "retry_or_request_human_review",
            rationale:
              "Maintenance data retrieval or " +
              "validation failed.",
            priority: "high",
          },

          confidence: 0,

          constraints: [
            "Maintenance evidence unavailable.",
            "Do not authorize maintenance actions.",
          ],

          status: "failed",

          nextAction: "replan",
        });
      }

      const risk = analyzeMaintenanceRisk(input);

      const evidenceRefs = [
        ...new Set([
          ...input.evidenceRefs,
          ...input.monitoringResult.evidenceRefs,
        ]),
      ];

      const findings = [
        {
          type: "maintenance_risk_assessment",

          description:
            `Maintenance risk index: ${risk.riskScore}/100. ` +
            `Risk level: ${risk.riskLevel}. ` +
            `Unresolved maintenance records: ` +
            `${risk.unresolvedRecords.length}.`,

          severity: risk.riskLevel,

          confidence: risk.confidence,

          evidenceRefs,
        },
      ];

      if (
        risk.maintenanceRatio !== null &&
        risk.maintenanceRatio >= 1
      ) {
        findings.push({
          type: "maintenance_interval_reached",

          description:
            "Configured maintenance interval " +
            "has been reached or exceeded.",

          severity: "high",

          confidence: risk.confidence,

          evidenceRefs: input.evidenceRefs,
        });
      }

      if (risk.incompleteData) {
        findings.push({
          type: "incomplete_maintenance_evidence",

          description:
            "Required maintenance or monitoring " +
            "evidence is incomplete.",

          severity: "medium",

          confidence: risk.confidence,

          evidenceRefs,
        });
      }

      return validateHandoff({
        taskId: input.taskId,

        agentName: AGENT_NAME,

        evidenceRefs,

        findings,

        recommendation: buildRecommendation(risk),

        confidence: risk.confidence,

        constraints: [
          "Risk score is a heuristic, not failure probability.",
          "No physical machine control is permitted.",
          "Maintenance requires orchestrator validation.",
          "Parts availability must be verified.",
          "Production scheduling must be considered.",
        ],

        status:
          risk.incompleteData
            ? "needs_review"
            : "completed",

        nextAction:
          risk.riskLevel === "critical"
            ? "escalate_to_orchestrator"
            : risk.incompleteData
              ? "request_additional_evidence"
              : ["high", "medium"].includes(
                  risk.riskLevel
                )
                ? "request_inventory_and_production_review"
                : "share_findings_with_orchestrator",
      });
    },
  };
}
