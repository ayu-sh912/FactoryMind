
import { z } from "zod";

import {
  MachineIdSchema
} from "../shared/operationalSchemas.js";

export const MeasurementSchema = z.object({
  measurementId: z.string().min(1),

  parameter: z.string().min(1),

  measuredValue: z.number().finite(),

  lowerTolerance: z.number().finite(),

  upperTolerance: z.number().finite()
}).refine(
  measurement =>
    measurement.lowerTolerance <= measurement.upperTolerance,
  {
    message: "Lower tolerance cannot exceed upper tolerance"
  }
);

export const InspectionRecordSchema = z.object({
  inspectionId: z.string().min(1),

  batchId: z.string().min(1),

  machineId: MachineIdSchema,

  sampleSize: z.number().int().positive(),

  defectCount: z.number().int().nonnegative(),

  measurements: z.array(MeasurementSchema).min(1),

  evidenceRefs: z.array(z.string().min(1)).min(1)
}).refine(
  record => record.defectCount <= record.sampleSize,
  {
    message: "Defect count cannot exceed sample size",
    path: ["defectCount"]
  }
);

export const QualityControlInputSchema = z.object({
  taskId: z.string().min(1),

  inspectionRecords: z.array(InspectionRecordSchema).min(1),

  evidenceRefs: z.array(z.string().min(1)).min(1)
}).superRefine((input, ctx) => {
  const inspectionIds = input.inspectionRecords.map(
    record => record.inspectionId
  );

  if (new Set(inspectionIds).size !== inspectionIds.length) {
    ctx.addIssue({
      code: "custom",
      message: "Duplicate inspection IDs"
    });
  }
});
