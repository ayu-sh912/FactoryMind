
import { z } from "zod";

export const MachineIdSchema = z.enum([
  "M-01",
  "M-02",
  "M-03",
  "M-04",
]);

export const TelemetryReadingSchema = z.object({
  timestamp: z.string().datetime(),

  vibration: z.number().nonnegative(),

  temperature: z.number().finite(),

  current: z.number().nonnegative(),
});

export const MonitoringInputSchema = z.object({
  taskId: z.string().min(1),

  machineId: MachineIdSchema,

  telemetry: z.array(
    TelemetryReadingSchema
  ).min(1),

  thresholds: z.object({
    vibration: z.object({
      warning: z.number().nonnegative(),
      critical: z.number().nonnegative(),
    }),

    temperature: z.object({
      warning: z.number().finite(),
      critical: z.number().finite(),
    }),

    current: z.object({
      warning: z.number().nonnegative(),
      critical: z.number().nonnegative(),
    }),
  }),

  evidenceRefs: z.array(z.string()).default([]),
});
