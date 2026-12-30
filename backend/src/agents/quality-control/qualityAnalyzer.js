
export function analyzeQuality(input) {
  const results = input.inspectionRecords.map(record => {
    const outOfTolerance = record.measurements.filter(
      measurement =>
        measurement.measuredValue <
          measurement.lowerTolerance ||
        measurement.measuredValue >
          measurement.upperTolerance
    );

    const defectRate =
      record.defectCount / record.sampleSize;

    const measurementFailure =
      outOfTolerance.length > 0;

    const risk =
      record.defectCount === record.sampleSize
        ? "critical"
        : measurementFailure && defectRate >= 0.1
          ? "critical"
          : measurementFailure || defectRate >= 0.1
            ? "high"
            : defectRate >= 0.05
              ? "medium"
              : "low";

    let action;

    if (risk === "critical" || risk === "high") {
      action = "recommend_batch_hold";
    } else if (risk === "medium") {
      action = "recommend_additional_inspection";
    } else {
      action = "recommend_release_review";
    }

    return {
      inspectionId: record.inspectionId,
      batchId: record.batchId,
      machineId: record.machineId,

      sampleSize: record.sampleSize,
      defectCount: record.defectCount,

      defectRate,

      outOfToleranceMeasurements:
        outOfTolerance.map(measurement => ({
          measurementId: measurement.measurementId,
          parameter: measurement.parameter,
          measuredValue: measurement.measuredValue,
          lowerTolerance: measurement.lowerTolerance,
          upperTolerance: measurement.upperTolerance
        })),

      risk,
      action
    };
  });

  const riskRank = {
    low: 1,
    medium: 2,
    high: 3,
    critical: 4
  };

  const overallRisk = results.reduce(
    (highest, result) =>
      riskRank[result.risk] > riskRank[highest]
        ? result.risk
        : highest,
    "low"
  );

  const actionRank = {
    recommend_release_review: 1,
    recommend_additional_inspection: 2,
    recommend_batch_hold: 3
  };

  const overallAction = results.reduce(
    (highest, result) =>
      actionRank[result.action] > actionRank[highest]
        ? result.action
        : highest,
    "recommend_release_review"
  );

  return {
    results,
    overallRisk,
    overallAction,
    batchCount: new Set(results.map(r => r.batchId)).size,
    inspectionCount: results.length,
    outOfToleranceCount: results.reduce(
      (sum, result) =>
        sum + result.outOfToleranceMeasurements.length,
      0
    )
  };
}
