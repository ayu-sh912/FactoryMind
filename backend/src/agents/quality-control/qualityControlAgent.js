
import {
  QualityControlInputSchema
} from "./qualityControlSchema.js";

import {
  analyzeQuality
} from "./qualityAnalyzer.js";

import {
  validateHandoff
} from "../shared/handoffSchema.js";

export function createQualityControlAgent({
  inspectionTool
} = {}) {
  return {
    async execute(rawInput) {
      try {
        let input;

        if (inspectionTool) {
          const toolData = await inspectionTool({
            taskId: rawInput.taskId
          });

          input = QualityControlInputSchema.parse({
            ...rawInput,
            inspectionRecords: toolData.inspectionRecords,
            evidenceRefs: toolData.evidenceRefs
          });
        } else {
          input = QualityControlInputSchema.parse(rawInput);
        }

        const analysis = analyzeQuality(input);

        const confidence = 0.85;

        const findings = analysis.results.map(result => ({
          type: `quality_risk_${result.risk}`,

          description:
            `Batch ${result.batchId}: ` +
            `defect rate ${(result.defectRate * 100).toFixed(2)}%, ` +
            `risk=${result.risk}, ` +
            `out-of-tolerance measurements=` +
            `${result.outOfToleranceMeasurements.length}`,

          severity: result.risk,

          confidence,

          evidenceRefs: input.inspectionRecords.find(
            record =>
              record.inspectionId === result.inspectionId
          ).evidenceRefs
        }));

        const needsReview =
          analysis.overallRisk === "high" ||
          analysis.overallRisk === "critical";

        return validateHandoff({
          taskId: input.taskId,

          agentName: "quality_control_agent",

          evidenceRefs: [
            ...new Set([
              ...input.evidenceRefs,
              ...input.inspectionRecords.flatMap(
                record => record.evidenceRefs
              )
            ])
          ],

          findings,

          recommendation: {
            action: analysis.overallAction,

            rationale:
              `Overall quality risk is ${analysis.overallRisk}. ` +
              `${analysis.outOfToleranceCount} measurement(s) ` +
              `are outside supplied tolerances.`,

            priority: needsReview
              ? "high"
              : analysis.overallRisk === "medium"
                ? "medium"
                : "low"
          },

          confidence,

          constraints: [
            "Assessment is based only on supplied inspection records",
            "No physical batch hold or release was executed",
            "Release requires authorized human or orchestrator approval",
            "Risk thresholds are baseline heuristics",
            `Batches analyzed: ${analysis.batchCount}`,
            `Inspections analyzed: ${analysis.inspectionCount}`,
            `Out-of-tolerance measurements: ${analysis.outOfToleranceCount}`
          ],

          status: needsReview
            ? "needs_review"
            : "completed",

          nextAction: needsReview
            ? "request_orchestrator_approval"
            : analysis.overallRisk === "medium"
              ? "request_additional_inspection"
              : "request_release_review"
        });

      } catch {
        return validateHandoff({
          taskId: rawInput.taskId,

          agentName: "quality_control_agent",

          evidenceRefs: [],

          findings: [{
            type: "quality_analysis_failure",

            description:
              "Quality analysis failed because inspection data could not be retrieved or validated.",

            severity: "high",

            confidence: 0,

            evidenceRefs: []
          }],

          recommendation: {
            action: "request_quality_review",

            rationale:
              "Quality status could not be verified.",

            priority: "high"
          },

          confidence: 0,

          constraints: [
            "Quality status is unverified",
            "No batch release or hold was executed"
          ],

          status: "failed",

          nextAction: "escalate"
        });
      }
    }
  };
}
