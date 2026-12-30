
import { z } from "zod";

import {
  MachineIdSchema,
} from "../shared/operationalSchemas.js";

import {
  AgentHandoffSchema,
} from "../shared/handoffSchema.js";

export const MaintenanceRecordSchema = z.object({
  recordId: z.string().min(1),

  timestamp: z.string().datetime(),

  type: z.enum([
    "preventive",
    "corrective",
    "inspection",
  ]),

  component: z.string().min(1),

  status: z.enum([
    "completed",
    "pending",
    "failed",
  ]),
});

export const MaintenanceInputSchema = z.object({
  taskId: z.string().min(1),

  machineId: MachineIdSchema,

  monitoringResult: AgentHandoffSchema.refine(
    (result) =>
      result.agentName === "machine_monitoring_agent",
    {
      message: "Expected a Monitoring Agent handoff",
    }
  ),

  operatingHours: z.number().nonnegative(),

  hoursSinceLastMaintenance:
    z.number().nonnegative().nullable(),

  maintenanceIntervalHours:
    z.number().positive(),

  maintenanceHistory:
    z.array(MaintenanceRecordSchema),

  evidenceRefs:
    z.array(z.string().min(1)).min(1),
}).refine(
  (input) =>
    input.hoursSinceLastMaintenance === null ||
    input.hoursSinceLastMaintenance <=
      input.operatingHours,
  {
    message: "Invalid maintenance operating hours",
  }
);
