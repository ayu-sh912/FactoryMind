
const SEVERITY_SCORES = {
  low: 0,
  medium: 15,
  high: 35,
  critical: 50,
};

export function analyzeMaintenanceRisk(input) {
  const {
    monitoringResult,
    hoursSinceLastMaintenance,
    maintenanceIntervalHours,
    maintenanceHistory,
  } = input;

  const anomalyScore = Math.max(
    0,
    ...monitoringResult.findings.map(
      (finding) =>
        SEVERITY_SCORES[finding.severity]
    )
  );

  const maintenanceRatio =
    hoursSinceLastMaintenance === null
      ? null
      : hoursSinceLastMaintenance /
        maintenanceIntervalHours;

  const intervalScore =
    maintenanceRatio === null
      ? 0
      : Math.min(30, maintenanceRatio * 30);

  const unresolvedRecords =
    maintenanceHistory.filter(
      (record) =>
        record.status === "pending" ||
        record.status === "failed"
    );

  const historyScore = Math.min(
    20,
    unresolvedRecords.length * 10
  );

  const riskScore = Math.min(
    100,
    Math.round(
      anomalyScore +
      intervalScore +
      historyScore
    )
  );

  let riskLevel = "low";

  if (riskScore >= 75) {
    riskLevel = "critical";
  } else if (riskScore >= 50) {
    riskLevel = "high";
  } else if (riskScore >= 25) {
    riskLevel = "medium";
  }

  // Never downgrade a critical monitoring finding.
  if (anomalyScore === 50) {
    riskLevel = "critical";
  } else if (
    anomalyScore === 35 &&
    ["low", "medium"].includes(riskLevel)
  ) {
    riskLevel = "high";
  }

  const incompleteData =
    hoursSinceLastMaintenance === null ||
    monitoringResult.status !== "completed" ||
    monitoringResult.evidenceRefs.length === 0;

  const confidence = Math.min(
    monitoringResult.confidence,
    incompleteData ? 0.5 : 0.85
  );

  return {
    riskScore,
    riskLevel,
    anomalyScore,
    intervalScore,
    historyScore,
    maintenanceRatio,
    unresolvedRecords,
    incompleteData,
    confidence,
  };
}
