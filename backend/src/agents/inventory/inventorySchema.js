
import { z } from "zod";

import {
  MachineIdSchema
} from "../shared/operationalSchemas.js";

import {
  AgentHandoffSchema
} from "../shared/handoffSchema.js";

export const PartRequirementSchema = z.object({
  partId: z.string().min(1),
  quantity: z.number().int().positive()
});

export const InventoryPartSchema = z.object({
  partId: z.string().min(1),
  partName: z.string().min(1),

  stockQuantity: z.number().int().nonnegative(),
  reservedQuantity: z.number().int().nonnegative(),

  compatibleMachineIds: z.array(MachineIdSchema),

  alternativePartIds: z.array(z.string()),

  leadTimeHours: z.number().nonnegative().nullable()
}).refine(
  (part) => part.reservedQuantity <= part.stockQuantity,
  {
    message: "Reserved quantity cannot exceed stock",
    path: ["reservedQuantity"]
  }
);

export const InventoryInputSchema = z.object({
  taskId: z.string().min(1),

  machineId: MachineIdSchema,

  maintenanceResult: AgentHandoffSchema.refine(
    (result) =>
      result.agentName === "predictive_maintenance_agent",
    {
      message: "Invalid maintenance agent result"
    }
  ),

  requiredParts: z.array(PartRequirementSchema).min(1),

  inventory: z.array(InventoryPartSchema),

  evidenceRefs: z.array(z.string().min(1)).min(1)
}).refine(
  (input) =>
    new Set(input.inventory.map(p => p.partId)).size ===
    input.inventory.length,
  {
    message: "Duplicate inventory part IDs",
    path: ["inventory"]
  }
);
