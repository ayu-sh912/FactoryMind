
const SEVERITY_RANK = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

function classifySeverity(value, thresholds) {
  if (value >= thresholds.critical) {
    return "critical";
  }

  if (value >= thresholds.warning) {
    return "high";
  }

  return "low";
}

function calculateTrend(values) {
  if (values.length < 2) {
    return {
      direction: "unknown",
      change: 0,
    };
  }

  const first = values[0];
  const last = values[values.length - 1];

  if (first === 0) {
    return {
      direction:
        last > first ? "increasing" :
        last < first ? "decreasing" :
        "stable",
      change: null,
    };
  }

  const change = ((last - first) / Math.abs(first)) * 100;

  return {
    direction:
      change > 5 ? "increasing" :
      change < -5 ? "decreasing" :
      "stable",

    change: Number(change.toFixed(2)),
  };
}

export function analyzeTelemetry(telemetry, thresholds) {
  const findings = [];

  const metrics = [
    {
      name: "vibration",
      threshold: thresholds.vibration,
      unit: "configured telemetry unit",
    },
    {
      name: "temperature",
      threshold: thresholds.temperature,
      unit: "configured telemetry unit",
    },
    {
      name: "current",
      threshold: thresholds.current,
      unit: "configured telemetry unit",
    },
  ];

  for (const metric of metrics) {
    const values = telemetry.map(
      (reading) => reading[metric.name]
    );

    const latestValue = values.at(-1);

    const severity = classifySeverity(
      latestValue,
      metric.threshold
    );

    const trend = calculateTrend(values);

    if (severity !== "low") {
      findings.push({
        type: `${metric.name}_anomaly`,

        description:
          `Latest ${metric.name} reading is ${latestValue}. ` +
          `Configured warning threshold is ${metric.threshold.warning} ` +
          `and critical threshold is ${metric.threshold.critical}. ` +
          `Trend: ${trend.direction}.`,

        severity,

        confidence: 1,

        evidenceRefs: [],
      });
    }

    if (trend.direction === "increasing") {
      findings.push({
        type: `${metric.name}_increasing_trend`,

        description:
          `${metric.name} is increasing across the ` +
          `provided telemetry window.`,

        severity: "medium",

        confidence: 0.8,

        evidenceRefs: [],
      });
    }
  }

  return findings;
}

export function getHighestSeverity(findings) {
  if (findings.length === 0) {
    return "low";
  }

  return findings.reduce(
    (highest, finding) =>
      SEVERITY_RANK[finding.severity] >
      SEVERITY_RANK[highest]
        ? finding.severity
        : highest,
    "low"
  );
}
