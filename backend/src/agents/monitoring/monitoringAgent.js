
import {
  MonitoringInputSchema,
} from "../shared/operationalSchemas.js";

import {
  validateHandoff,
} from "../shared/handoffSchema.js";

import {
  analyzeTelemetry,
  getHighestSeverity,
} from "./anomalyRules.js";

const AGENT_NAME = "machine_monitoring_agent";

function buildRecommendation(severity) {
  if (severity === "critical") {
    return {
      action: "escalate_and_request_inspection",

      rationale:
        "Critical configured telemetry threshold exceeded. " +
        "Request inspection and further investigation.",

      priority: "critical",
    };
  }

  if (severity === "high") {
    return {
      action: "request_diagnostic_review",

      rationale:
        "A configured warning threshold has been exceeded.",

      priority: "high",
    };
  }

  if (severity === "medium") {
    return {
      action: "increase_monitoring_frequency",

      rationale:
        "An increasing telemetry trend requires observation.",

      priority: "medium",
    };
  }

  return {
    action: "continue_monitoring",

    rationale:
      "No configured threshold violations were detected.",

    priority: "low",
  };
}

export function createMonitoringAgent({
  telemetryTool,
} = {}) {
  return {
    async execute(rawInput) {
      const input =
        MonitoringInputSchema.parse(rawInput);

      let telemetry = input.telemetry;

      let evidenceRefs = [...input.evidenceRefs];

      if (telemetryTool) {
        const result = await telemetryTool({
          machineId: input.machineId,
          taskId: input.taskId,
        });

        // Tool results are also validated.
        const validatedTelemetry =
          MonitoringInputSchema.parse({
            ...input,
            telemetry: result.telemetry,
            evidenceRefs: result.evidenceRefs ?? [],
          });

        telemetry = validatedTelemetry.telemetry;

        evidenceRefs = [
          ...evidenceRefs,
          ...validatedTelemetry.evidenceRefs,
        ];
      }

      const findings = analyzeTelemetry(
        telemetry,
        input.thresholds
      );

      // Attach only evidence references supplied by
      // the operational source.
      findings.forEach((finding) => {
        finding.evidenceRefs = [...evidenceRefs];
      });

      const severity =
        getHighestSeverity(findings);

      const recommendation =
        buildRecommendation(severity);

      const confidence =
        findings.length === 0
          ? 0.9
          : Math.min(
              ...findings.map(
                (finding) => finding.confidence
              )
            );

      return validateHandoff({
        taskId: input.taskId,

        agentName: AGENT_NAME,

        evidenceRefs,

        findings,

        recommendation,

        confidence,

        constraints: [
          "No physical machine control is permitted.",
          "Telemetry must originate from a validated source.",
          "Thresholds must originate from configured operational data.",
          "Recommendations require orchestrator validation.",
        ],

        status: "completed",

        nextAction:
          severity === "critical"
            ? "escalate_to_orchestrator"
            : "share_findings_with_orchestrator",
      });
    },
  };
}
