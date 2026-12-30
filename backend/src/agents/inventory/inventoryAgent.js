
import {
  InventoryInputSchema
} from "./inventorySchema.js";

import {
  analyzeStock
} from "./stockAnalyzer.js";

import {
  validateHandoff
} from "../shared/handoffSchema.js";

export function createInventoryAgent({
  inventoryTool
} = {}) {

  return {
    async execute(rawInput) {
      let input;

      if (inventoryTool) {
        try {
          const toolData = await inventoryTool({
            machineId: rawInput.machineId,
            requiredParts: rawInput.requiredParts
          });

          input = InventoryInputSchema.parse({
            ...rawInput,
            inventory: toolData.inventory,
            evidenceRefs: toolData.evidenceRefs
          });

        } catch {
          return validateHandoff({
            taskId: rawInput.taskId,
            agentName: "inventory_agent",

            evidenceRefs: [],

            findings: [{
              type: "inventory_tool_failure",
              description:
                "Inventory data could not be retrieved or validated.",
              severity: "high",
              confidence: 0,
              evidenceRefs: []
            }],

            recommendation: {
              action: "retry_or_request_human_review",
              rationale:
                "Part availability cannot be confirmed.",
              priority: "high"
            },

            confidence: 0,

            constraints: [
              "Inventory availability is unverified",
              "No stock allocation has been committed"
            ],

            status: "failed",
            nextAction: "replan"
          });
        }
      } else {
        input = InventoryInputSchema.parse(rawInput);
      }

      const analysis = analyzeStock(input);

      const evidenceRefs = [...new Set([
        ...input.maintenanceResult.evidenceRefs,
        ...input.evidenceRefs
      ])];

      const confidence = Math.min(
        input.maintenanceResult.confidence,
        analysis.hasUnknownData ? 0.5 : 0.9
      );

      const findings = analysis.results.map(result => {
        const alternativeDescription =
          result.alternatives
            .map(part => `${part.partId}: ${part.quantity}`)
            .join(", ") || "none";

        return {
          type: `inventory_${result.status}`,

          description:
            `Part ${result.partId}: ` +
            `required=${result.requiredQuantity}, ` +
            `available=${result.availableQuantity}, ` +
            `allocated=${result.allocatedQuantity}, ` +
            `shortage=${result.shortageQuantity}, ` +
            `alternatives=${alternativeDescription}, ` +
            `leadTimeHours=${result.leadTimeHours ?? "unknown"}`,

          severity:
            result.shortageQuantity > 0
              ? "high"
              : result.status === "alternative_available"
                ? "medium"
                : "low",

          confidence,
          evidenceRefs: input.evidenceRefs
        };
      });

      let action;
      let priority;
      let rationale;
      let nextAction;

      const needsReview =
        analysis.hasUnknownData ||
        analysis.hasIncompatibleParts ||
        input.maintenanceResult.status !== "completed";

      if (needsReview) {
        action = "request_inventory_or_maintenance_review";
        priority = "high";
        rationale =
          "Part requirements or compatibility need verification.";
        nextAction = "request_additional_evidence";

      } else if (!analysis.allPartsAvailable) {
        action = "request_replenishment_review";
        priority = "high";
        rationale =
          "Available stock and alternatives cannot satisfy all requirements.";
        nextAction = "request_production_planning_review";

      } else if (analysis.hasAlternatives) {
        action = "request_alternative_part_approval";
        priority = "medium";
        rationale =
          "Requirements can be fulfilled using compatible alternatives.";
        nextAction = "request_orchestrator_approval";

      } else {
        action = "confirm_parts_availability";
        priority = "low";
        rationale =
          "All required original parts are available.";
        nextAction = "request_production_planning_review";
      }

      return validateHandoff({
        taskId: input.taskId,

        agentName: "inventory_agent",

        evidenceRefs,
        findings,

        recommendation: {
          action,
          rationale,
          priority
        },

        confidence,

        constraints: [
          "Availability is based on the supplied inventory snapshot",
          "No physical stock reservation has been performed",
          "Alternative parts require approval",
          "Replenishment lead time is an estimate",
          `Estimated replenishment hours: ${
            analysis.estimatedLeadTimeHours ?? "unknown"
          }`
        ],

        status: needsReview ? "needs_review" : "completed",

        nextAction
      });
    }
  };
}
