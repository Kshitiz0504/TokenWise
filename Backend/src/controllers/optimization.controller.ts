
import type { Request, Response } from "express";

import {
  optimizationRequestSchema,
} from "../schemas/workload.schema.js";

import {
  calculateBaselineSummary,
} from "../engine/baselineCalculator.js";

import {
  PricingResolutionError,
} from "../engine/pricingResolver.js";

export function calculateBaseline(
  req: Request,
  res: Response
): void {
  try {
    // 1. Validate incoming request.
    const validation =
      optimizationRequestSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Invalid workload configuration.",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });

      return;
    }

    // 2. Calculate baseline expenditure.
    const result = calculateBaselineSummary(
      validation.data.workloads
    );

    // 3. Return calculation results.
    res.status(200).json({
      success: true,
      message: "Baseline cost calculated successfully.",
      data: result,
    });

  } catch (error) {

    // 4. Handle known pricing errors.
    if (error instanceof PricingResolutionError) {
      res.status(400).json({
        success: false,
        code: error.code,
        message: error.message,
      });

      return;
    }

    // 5. Handle unexpected server errors.
    console.error("Baseline calculation failed:", error);

    res.status(500).json({
      success: false,
      code: "INTERNAL_SERVER_ERROR",
      message: "Unable to calculate baseline costs.",
    });
  }
}
