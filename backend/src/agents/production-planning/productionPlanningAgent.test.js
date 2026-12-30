
import test from "node:test";
import assert from "node:assert/strict";

import {
  analyzeSchedule
} from "./scheduleAnalyzer.js";

import {
  createProductionPlanningAgent
} from "./productionPlanningAgent.js";

function createInput() {
  return {
    taskId: "TASK-PLAN-001",

    planningHorizonHours: 48,

    currentTimeHours: 0,

    productionOrders: [
      {
        orderId: "ORDER-001",
        machineId: "M-01",
        productId: "PRODUCT-A",
        quantity: 10,
        processingTimeHours: 5,
        deadlineHours: 24,
        priority: "high",
        dependencies: []
      },
      {
        orderId: "ORDER-002",
        machineId: "M-02",
        productId: "PRODUCT-B",
        quantity: 5,
        processingTimeHours: 4,
        deadlineHours: 24,
        priority: "medium",
        dependencies: ["ORDER-001"]
      }
    ],

    machineCapacities: [
      {
        machineId: "M-01",
        availableHours: 24,
        unavailableHours: 0,
        maintenanceStatus: "available"
      },
      {
        machineId: "M-02",
        availableHours: 24,
        unavailableHours: 0,
        maintenanceStatus: "available"
      }
    ],

    evidenceRefs: ["production-state-001"]
  };
}

test("generates feasible schedule", async () => {
  const result = await createProductionPlanningAgent()
    .execute(createInput());

  assert.equal(result.status, "completed");

  assert.equal(
    result.recommendation.action,
    "propose_production_schedule"
  );
});

test("respects order dependencies", () => {
  const result = analyzeSchedule(createInput());

  const first = result.schedule.find(
    order => order.orderId === "ORDER-001"
  );

  const second = result.schedule.find(
    order => order.orderId === "ORDER-002"
  );

  assert.ok(second.startTime >= first.endTime);
});

test("detects missed deadlines", () => {
  const input = createInput();

  input.productionOrders[0].processingTimeHours = 30;
  input.productionOrders[0].deadlineHours = 10;

  const result = analyzeSchedule(input);

  assert.equal(result.feasible, false);
  assert.equal(result.missedDeadlines, 2);
});

test("detects machine maintenance constraints", () => {
  const input = createInput();

  input.machineCapacities[0].maintenanceStatus =
    "scheduled_maintenance";

  const result = analyzeSchedule(input);

  assert.equal(result.feasible, false);
});

test("rejects dependency cycles", () => {
  const input = createInput();

  input.productionOrders[0].dependencies = [
    "ORDER-002"
  ];

  assert.throws(
    () => analyzeSchedule(input),
    /dependency cycle/
  );
});

test("rejects missing machine capacity", async () => {
  const input = createInput();

  input.machineCapacities =
    input.machineCapacities.filter(
      machine => machine.machineId !== "M-01"
    );

  const result = await createProductionPlanningAgent()
    .execute(input);

  assert.equal(result.status, "failed");
});

test("handles planning tool failure", async () => {
  const agent = createProductionPlanningAgent({
    planningTool: async () => {
      throw new Error("Capacity service unavailable");
    }
  });

  const result = await agent.execute(createInput());

  assert.equal(result.status, "failed");
  assert.equal(result.confidence, 0);
  assert.equal(result.nextAction, "escalate");
});

test("accepts validated mock capacity data", async () => {
  const input = createInput();

  const agent = createProductionPlanningAgent({
    planningTool: async () => ({
      machineCapacities: input.machineCapacities,
      evidenceRefs: ["capacity-tool-001"]
    })
  });

  const result = await agent.execute(input);

  assert.equal(result.status, "completed");

  assert.ok(
    result.evidenceRefs.includes("capacity-tool-001")
  );
});

test("preserves production evidence", async () => {
  const result = await createProductionPlanningAgent()
    .execute(createInput());

  assert.ok(
    result.evidenceRefs.includes("production-state-001")
  );
});

test("rejects duplicate production orders", async () => {
  const input = createInput();

  input.productionOrders.push({
    ...input.productionOrders[0]
  });

  const result = await createProductionPlanningAgent()
    .execute(input);

  assert.equal(result.status, "failed");
});
