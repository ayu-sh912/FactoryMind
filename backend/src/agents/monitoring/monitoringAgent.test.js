
import test from "node:test";
import assert from "node:assert/strict";

import {
  createMonitoringAgent,
} from "./monitoringAgent.js";

const agent = createMonitoringAgent();

const thresholds = {
  vibration: {
    warning: 5,
    critical: 10,
  },

  temperature: {
    warning: 70,
    critical: 90,
  },

  current: {
    warning: 15,
    critical: 25,
  },
};


function createInput(overrides = {}) {
  return {
    taskId: "TASK-001",

    machineId: "M-01",

    telemetry: [
      {
        timestamp: "2026-12-29T10:00:00.000Z",
        vibration: 2,
        temperature: 40,
        current: 8,
      },
      {
        timestamp: "2026-12-29T10:01:00.000Z",
        vibration: 2,
        temperature: 40,
        current: 8,
      },
    ],

    thresholds,

    evidenceRefs: ["telemetry:M-01:window-001"],

    ...overrides,
  };
}


test("detects critical vibration anomaly", async () => {
  const input = createInput({
    telemetry: [
      {
        timestamp: "2026-12-29T10:00:00.000Z",
        vibration: 12,
        temperature: 40,
        current: 8,
      },
    ],
  });

  const result = await agent.execute(input);

  assert.equal(
    result.recommendation.priority,
    "critical"
  );

  assert.equal(
    result.nextAction,
    "escalate_to_orchestrator"
  );

  assert.equal(
    result.status,
    "completed"
  );
});

test("detects increasing vibration trend", async () => {
  const input = createInput({
    telemetry: [
      {
        timestamp: "2026-12-29T10:00:00.000Z",
        vibration: 1,
        temperature: 40,
        current: 8,
      },
      {
        timestamp: "2026-12-29T10:01:00.000Z",
        vibration: 2,
        temperature: 40,
        current: 8,
      },
      {
        timestamp: "2026-12-29T10:02:00.000Z",
        vibration: 4,
        temperature: 40,
        current: 8,
      },
    ],
  });

  const result = await agent.execute(input);

  assert.ok(
    result.findings.some(
      (finding) =>
        finding.type ===
        "vibration_increasing_trend"
    )
  );
});

test("returns low priority when telemetry is normal", async () => {
  const result = await agent.execute(
    createInput()
  );

  assert.equal(
    result.recommendation.priority,
    "low"
  );

  assert.equal(
    result.recommendation.action,
    "continue_monitoring"
  );
});

test("rejects an invalid machine ID", async () => {
  await assert.rejects(
    agent.execute(
      createInput({
        machineId: "M-99",
      })
    )
  );
});

test("preserves supplied evidence references", async () => {
  const result = await agent.execute(
    createInput()
  );

  assert.ok(
    result.evidenceRefs.includes(
      "telemetry:M-01:window-001"
    )
  );
});

