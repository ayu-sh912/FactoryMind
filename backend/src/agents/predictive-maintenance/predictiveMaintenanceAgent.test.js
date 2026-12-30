
import test from "node:test";
import assert from "node:assert/strict";

import {
  createPredictiveMaintenanceAgent,
} from "./predictiveMaintenanceAgent.js";

import {
  createMonitoringAgent,
} from "../monitoring/monitoringAgent.js";

const agent =
  createPredictiveMaintenanceAgent();

const monitoringAgent =
  createMonitoringAgent();

async function createInput({
  vibration = 2,
  ...overrides
} = {}) {
  const monitoringResult =
    await monitoringAgent.execute({
      taskId: "MON-001",

      machineId: "M-01",

      telemetry: [
        {
          timestamp:
            "2026-12-29T10:00:00.000Z",
          vibration,
          temperature: 40,
          current: 8,
        },
      ],

      thresholds: {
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
      },

      evidenceRefs: [
        "telemetry:M-01:001",
      ],
    });

  return {
    taskId: "MAINT-001",

    machineId: "M-01",

    monitoringResult,

    operatingHours: 2000,

    hoursSinceLastMaintenance: 100,

    maintenanceIntervalHours: 500,

    maintenanceHistory: [
      {
        recordId: "MR-001",

        timestamp:
          "2026-12-20T10:00:00.000Z",

        type: "preventive",

        component: "motor",

        status: "completed",
      },
    ],

    evidenceRefs: [
      "maintenance:M-01:001",
    ],

    ...overrides,
  };
}

test("detects low maintenance risk", async () => {
  const result = await agent.execute(
    await createInput()
  );

  assert.equal(
    result.recommendation.priority,
    "low"
  );

  assert.equal(result.status, "completed");
});

test("detects high maintenance risk", async () => {
  const result = await agent.execute(
    await createInput({
      vibration: 7,
      hoursSinceLastMaintenance: 400,
    })
  );

  assert.equal(
    result.recommendation.priority,
    "high"
  );

  assert.equal(
    result.nextAction,
    "request_inventory_and_production_review"
  );
});

test("preserves critical monitoring severity", async () => {
  const result = await agent.execute(
    await createInput({
      vibration: 12,
    })
  );

  assert.equal(
    result.recommendation.priority,
    "critical"
  );

  assert.equal(
    result.nextAction,
    "escalate_to_orchestrator"
  );
});

test("detects overdue maintenance", async () => {
  const result = await agent.execute(
    await createInput({
      hoursSinceLastMaintenance: 600,
    })
  );

  assert.ok(
    result.findings.some(
      (finding) =>
        finding.type ===
        "maintenance_interval_reached"
    )
  );
});

test("handles missing maintenance data", async () => {
  const result = await agent.execute(
    await createInput({
      hoursSinceLastMaintenance: null,
    })
  );

  assert.equal(
    result.status,
    "needs_review"
  );

  assert.ok(result.confidence <= 0.5);

  assert.equal(
    result.nextAction,
    "request_additional_evidence"
  );
});

test("rejects invalid maintenance interval", async () => {
  const input = await createInput({
    maintenanceIntervalHours: 0,
  });

  await assert.rejects(
    agent.execute(input)
  );
});

test("preserves evidence from both agents", async () => {
  const result = await agent.execute(
    await createInput()
  );

  assert.ok(
    result.evidenceRefs.includes(
      "telemetry:M-01:001"
    )
  );

  assert.ok(
    result.evidenceRefs.includes(
      "maintenance:M-01:001"
    )
  );
});

test("handles maintenance tool failure", async () => {
  const failingAgent =
    createPredictiveMaintenanceAgent({
      maintenanceTool: async () => {
        throw new Error("Database unavailable");
      },
    });

  const result = await failingAgent.execute(
    await createInput()
  );

  assert.equal(result.status, "failed");
  assert.equal(result.confidence, 0);
  assert.equal(result.nextAction, "replan");
});

test("accepts validated mock tool data", async () => {
  const input = await createInput();

  const toolAgent =
    createPredictiveMaintenanceAgent({
      maintenanceTool: async () => ({
        operatingHours: 2000,
        hoursSinceLastMaintenance: 400,
        maintenanceIntervalHours: 500,
        maintenanceHistory:
          input.maintenanceHistory,
        evidenceRefs: [
          "mock-tool:maintenance:001",
        ],
      }),
    });

  const result =
    await toolAgent.execute(input);

  assert.equal(result.status, "completed");

  assert.ok(
    result.evidenceRefs.includes(
      "mock-tool:maintenance:001"
    )
  );
});
