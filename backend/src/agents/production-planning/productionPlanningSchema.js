
import { z } from "zod";

import {
  MachineIdSchema
} from "../shared/operationalSchemas.js";

export const ProductionOrderSchema = z.object({
  orderId: z.string().min(1),
  machineId: MachineIdSchema,

  productId: z.string().min(1),

  quantity: z.number().int().positive(),

  processingTimeHours: z.number().positive(),

  deadlineHours: z.number().nonnegative(),

  priority: z.enum(["low", "medium", "high", "critical"]),

  dependencies: z.array(z.string()).default([])
});

export const MachineCapacitySchema = z.object({
  machineId: MachineIdSchema,

  availableHours: z.number().nonnegative(),

  unavailableHours: z.number().nonnegative().default(0),

  maintenanceStatus: z.enum([
    "available",
    "scheduled_maintenance",
    "unavailable",
    "unknown"
  ])
});

export const ProductionPlanningInputSchema = z.object({
  taskId: z.string().min(1),

  planningHorizonHours: z.number().positive(),

  currentTimeHours: z.number().nonnegative(),

  productionOrders: z.array(ProductionOrderSchema).min(1),

  machineCapacities: z.array(MachineCapacitySchema).min(1),

  evidenceRefs: z.array(z.string().min(1)).min(1)
}).superRefine((input, ctx) => {
  const orderIds = input.productionOrders.map(
    order => order.orderId
  );

  if (new Set(orderIds).size !== orderIds.length) {
    ctx.addIssue({
      code: "custom",
      message: "Duplicate production order IDs"
    });
  }

  const machineIds = input.machineCapacities.map(
    machine => machine.machineId
  );

  if (new Set(machineIds).size !== machineIds.length) {
    ctx.addIssue({
      code: "custom",
      message: "Duplicate machine capacity records"
    });
  }

  for (const order of input.productionOrders) {
    if (!machineIds.includes(order.machineId)) {
      ctx.addIssue({
        code: "custom",
        message: `Missing capacity for machine ${order.machineId}`
      });
    }

    for (const dependency of order.dependencies) {
      if (!orderIds.includes(dependency)) {
        ctx.addIssue({
          code: "custom",
          message: `Unknown dependency ${dependency}`
        });
      }
    }
  }
});
