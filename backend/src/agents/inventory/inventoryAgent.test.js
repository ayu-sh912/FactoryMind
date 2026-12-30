
import test from "node:test";
import assert from "node:assert/strict";

import {
  createInventoryAgent
} from "./inventoryAgent.js";

import {
  analyzeStock
} from "./stockAnalyzer.js";

function createInput() {
  return {
    taskId: "TASK-INV-001",
    machineId: "M-01",

    maintenanceResult: {
      taskId: "TASK-MAINT-001",
      agentName: "predictive_maintenance_agent",

      evidenceRefs: ["maintenance-001"],

      findings: [{
        type: "maintenance_risk_assessment",
        description: "Priority inspection required",
        severity: "high",
        confidence: 0.85,
        evidenceRefs: ["maintenance-001"]
      }],

      recommendation: {
        action: "plan_priority_inspection",
        rationale: "Elevated maintenance risk",
        priority: "high"
      },

      confidence: 0.85,
      constraints: [],
      status: "completed",
      nextAction: "request_inventory_and_production_review"
    },

    requiredParts: [{
      partId: "BRG-01",
      quantity: 3
    }],

    inventory: [
      {
        partId: "BRG-01",
        partName: "Primary Bearing",
        stockQuantity: 10,
        reservedQuantity: 2,
        compatibleMachineIds: ["M-01", "M-02"],
        alternativePartIds: ["BRG-02"],
        leadTimeHours: 24
      },
      {
        partId: "BRG-02",
        partName: "Alternative Bearing",
        stockQuantity: 5,
        reservedQuantity: 0,
        compatibleMachineIds: ["M-01"],
        alternativePartIds: [],
        leadTimeHours: 48
      }
    ],

    evidenceRefs: ["inventory-001"]
  };
}

test("confirms sufficient stock", async () => {
  const agent = createInventoryAgent();
  const result = await agent.execute(createInput());

  assert.equal(
    result.recommendation.action,
    "confirm_parts_availability"
  );

  assert.equal(result.status, "completed");
});

test("accounts for reserved stock", () => {
  const input = createInput();

  input.inventory[0].reservedQuantity = 9;

  const result = analyzeStock(input);

  assert.equal(result.results[0].availableQuantity, 1);
  assert.equal(result.results[0].allocatedQuantity, 1);
});

test("detects shortage without alternatives", async () => {
  const input = createInput();

  input.inventory[0].stockQuantity = 2;
  input.inventory[1].stockQuantity = 0;

  const result =
    await createInventoryAgent().execute(input);

  assert.equal(
    result.recommendation.action,
    "request_replenishment_review"
  );
});

test("finds compatible alternative parts", async () => {
  const input = createInput();

  input.inventory[0].stockQuantity = 2;

  const result =
    await createInventoryAgent().execute(input);

  assert.equal(
    result.recommendation.action,
    "request_alternative_part_approval"
  );
});

test("rejects incompatible alternatives", () => {
  const input = createInput();

  input.inventory[0].stockQuantity = 2;
  input.inventory[1].compatibleMachineIds = ["M-04"];

  const result = analyzeStock(input);

  assert.equal(result.allPartsAvailable, false);
  assert.equal(result.results[0].alternatives.length, 0);
});

test("handles unknown required parts", async () => {
  const input = createInput();

  input.requiredParts[0].partId = "UNKNOWN-01";

  const result =
    await createInventoryAgent().execute(input);

  assert.equal(result.status, "needs_review");
});

test("rejects invalid stock quantities", async () => {
  const input = createInput();

  input.inventory[0].stockQuantity = -5;

  await assert.rejects(
    () => createInventoryAgent().execute(input)
  );
});

test("preserves evidence from both agents", async () => {
  const result =
    await createInventoryAgent().execute(createInput());

  assert.ok(
    result.evidenceRefs.includes("maintenance-001")
  );

  assert.ok(
    result.evidenceRefs.includes("inventory-001")
  );
});

test("handles inventory tool failure", async () => {
  const agent = createInventoryAgent({
    inventoryTool: async () => {
      throw new Error("Inventory service unavailable");
    }
  });

  const result = await agent.execute(createInput());

  assert.equal(result.status, "failed");
  assert.equal(result.confidence, 0);
  assert.equal(result.nextAction, "replan");
});

test("accepts validated mock inventory tool data", async () => {
  const input = createInput();

  const agent = createInventoryAgent({
    inventoryTool: async () => ({
      inventory: input.inventory,
      evidenceRefs: ["inventory-tool-001"]
    })
  });

  const result = await agent.execute(input);

  assert.equal(result.status, "completed");

  assert.ok(
    result.evidenceRefs.includes("inventory-tool-001")
  );
});

test("prevents double allocation of alternative stock", () => {
  const input = createInput();

  input.inventory[0].stockQuantity = 2;
  input.inventory[1].stockQuantity = 3;

  input.inventory.push({
    ...input.inventory[0],
    partId: "BRG-03"
  });

  input.requiredParts.push({
    partId: "BRG-03",
    quantity: 3
  });

  const result = analyzeStock(input);

  const totalAlternativeAllocation = result.results
    .flatMap(part => part.alternatives)
    .reduce((sum, part) => sum + part.quantity, 0);

  assert.equal(totalAlternativeAllocation, 3);
  assert.equal(result.allPartsAvailable, false);
});

test("calculates replenishment lead time", () => {
  const input = createInput();

  input.inventory[0].stockQuantity = 2;
  input.inventory[1].stockQuantity = 0;

  const result = analyzeStock(input);

  assert.equal(result.estimatedLeadTimeHours, 24);
});

test("merges duplicate part requirements", () => {
  const input = createInput();

  input.requiredParts.push({
    partId: "BRG-01",
    quantity: 2
  });

  const result = analyzeStock(input);

  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].requiredQuantity, 5);
});
