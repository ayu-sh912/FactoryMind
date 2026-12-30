
import test from "node:test";
import assert from "node:assert/strict";

import {
  analyzeQuality
} from "./qualityAnalyzer.js";

import {
  createQualityControlAgent
} from "./qualityControlAgent.js";

function createInput() {
  return {
    taskId: "TASK-QC-001",

    evidenceRefs: ["quality-state-001"],

    inspectionRecords: [{
      inspectionId: "INSP-001",
      batchId: "BATCH-001",
      machineId: "M-01",

      sampleSize: 100,
      defectCount: 2,

      measurements: [{
        measurementId: "MEAS-001",
        parameter: "diameter",
        measuredValue: 10.2,
        lowerTolerance: 9.5,
        upperTolerance: 10.5
      }],

      evidenceRefs: ["inspection-001"]
    }]
  };
}

test("detects low quality risk", async () => {
  const result = await createQualityControlAgent()
    .execute(createInput());

  assert.equal(result.status, "completed");

  assert.equal(
    result.recommendation.action,
    "recommend_release_review"
  );
});

test("detects medium defect rate", () => {
  const input = createInput();

  input.inspectionRecords[0].defectCount = 6;

  const result = analyzeQuality(input);

  assert.equal(result.overallRisk, "medium");

  assert.equal(
    result.overallAction,
    "recommend_additional_inspection"
  );
});

test("detects high defect rate", () => {
  const input = createInput();

  input.inspectionRecords[0].defectCount = 15;

  const result = analyzeQuality(input);

  assert.equal(result.overallRisk, "high");

  assert.equal(
    result.overallAction,
    "recommend_batch_hold"
  );
});

test("detects out-of-tolerance measurements", () => {
  const input = createInput();

  input.inspectionRecords[0]
    .measurements[0].measuredValue = 11;

  const result = analyzeQuality(input);

  assert.equal(result.overallRisk, "high");

  assert.equal(result.outOfToleranceCount, 1);
});

test("detects critical quality risk", () => {
  const input = createInput();

  input.inspectionRecords[0].defectCount = 100;

  const result = analyzeQuality(input);

  assert.equal(result.overallRisk, "critical");
});

test("rejects defect count exceeding sample size", async () => {
  const input = createInput();

  input.inspectionRecords[0].defectCount = 101;

  const result = await createQualityControlAgent()
    .execute(input);

  assert.equal(result.status, "failed");
  assert.equal(result.confidence, 0);
});

test("rejects invalid machine ID", async () => {
  const input = createInput();

  input.inspectionRecords[0].machineId = "M-99";

  const result = await createQualityControlAgent()
    .execute(input);

  assert.equal(result.status, "failed");
});

test("preserves inspection evidence", async () => {
  const result = await createQualityControlAgent()
    .execute(createInput());

  assert.ok(
    result.evidenceRefs.includes("quality-state-001")
  );

  assert.ok(
    result.evidenceRefs.includes("inspection-001")
  );
});

test("handles inspection tool failure", async () => {
  const agent = createQualityControlAgent({
    inspectionTool: async () => {
      throw new Error("Inspection service unavailable");
    }
  });

  const result = await agent.execute(createInput());

  assert.equal(result.status, "failed");
  assert.equal(result.confidence, 0);
  assert.equal(result.nextAction, "escalate");
});

test("accepts validated mock inspection data", async () => {
  const input = createInput();

  const agent = createQualityControlAgent({
    inspectionTool: async () => ({
      inspectionRecords: input.inspectionRecords,
      evidenceRefs: ["inspection-tool-001"]
    })
  });

  const result = await agent.execute(input);

  assert.equal(result.status, "completed");

  assert.ok(
    result.evidenceRefs.includes("inspection-tool-001")
  );
});

test("detects highest risk across multiple batches", () => {
  const input = createInput();

  input.inspectionRecords.push({
    ...input.inspectionRecords[0],

    inspectionId: "INSP-002",
    batchId: "BATCH-002",

    defectCount: 20,

    evidenceRefs: ["inspection-002"]
  });

  const result = analyzeQuality(input);

  assert.equal(result.batchCount, 2);
  assert.equal(result.overallRisk, "high");
});

test("rejects invalid tolerance ranges", async () => {
  const input = createInput();

  input.inspectionRecords[0]
    .measurements[0].lowerTolerance = 12;

  input.inspectionRecords[0]
    .measurements[0].upperTolerance = 10;

  const result = await createQualityControlAgent()
    .execute(input);

  assert.equal(result.status, "failed");
});
