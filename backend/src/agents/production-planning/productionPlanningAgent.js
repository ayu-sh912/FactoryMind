
import {
  ProductionPlanningInputSchema
} from "./productionPlanningSchema.js";

import {
  analyzeSchedule
} from "./scheduleAnalyzer.js";

import {
  validateHandoff
} from "../shared/handoffSchema.js";

export function createProductionPlanningAgent({
  planningTool
} = {}) {
  return {
    async execute(rawInput) {
      let input;

      try {
        if (planningTool) {
          const toolData = await planningTool({
            taskId: rawInput.taskId,
            productionOrders: rawInput.productionOrders,
            machineIds: [
              "M-01",
              "M-02",
              "M-03",
              "M-04"
            ]
          });

          input = ProductionPlanningInputSchema.parse({
            ...rawInput,
            machineCapacities: toolData.machineCapacities,
            evidenceRefs: toolData.evidenceRefs
          });
        } else {
          input = ProductionPlanningInputSchema.parse(
            rawInput
          );
        }

        const analysis = analyzeSchedule(input);

        const confidence = analysis.feasible ? 0.85 : 0.7;

        const findings = analysis.schedule.map(item => ({
          type: item.feasible
            ? "schedule_feasible"
            : "schedule_disruption",

          description:
            `Order ${item.orderId} on ${item.machineId}: ` +
            `start=${item.startTime}, ` +
            `finish=${item.endTime}. ${item.reason}`,

          severity: item.feasible ? "low" : "high",

          confidence,

          evidenceRefs: input.evidenceRefs
        }));

        return validateHandoff({
          taskId: input.taskId,

          agentName: "production_planning_agent",

          evidenceRefs: input.evidenceRefs,

          findings,

          recommendation: {
            action: analysis.feasible
              ? "propose_production_schedule"
              : "request_schedule_replanning",

            rationale: analysis.feasible
              ? "All orders meet the evaluated schedule constraints."
              : "One or more orders violate capacity, deadline, or availability constraints.",

            priority: analysis.feasible ? "medium" : "high"
          },

          confidence,

          constraints: [
            "Schedule is a proposal, not an executed plan",
            "No physical machine control is performed",
            "Machine capacity comes from supplied evidence",
            "Schedule uses deterministic heuristic ordering",
            `Orders scheduled: ${analysis.totalOrders}`,
            `Feasible orders: ${analysis.feasibleCount}`,
            `Missed deadlines: ${analysis.missedDeadlines}`
          ],

          status: analysis.feasible
            ? "completed"
            : "needs_review",

          nextAction: analysis.feasible
            ? "request_orchestrator_approval"
            : "replan"
        });

      } catch (error) {
        return validateHandoff({
          taskId: rawInput.taskId,

          agentName: "production_planning_agent",

          evidenceRefs: [],

          findings: [{
            type: "planning_failure",

            description:
              "Planning failed because the input, tool data, or dependency structure could not be validated.",

            severity: "high",

            confidence: 0,

            evidenceRefs: []
          }],

          recommendation: {
            action: "request_schedule_review",

            rationale:
              "A safe schedule could not be generated.",

            priority: "high"
          },

          confidence: 0,

          constraints: [
            "No production schedule was executed",
            "Planning data requires verification"
          ],

          status: "failed",

          nextAction: "escalate"
        });
      }
    }
  };
}
