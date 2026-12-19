
import type {
  Request,
  Response,
} from "express";

import {
  optimizationRequestSchema,
} from "../schemas/optimization.schema.js";

import {
  optimizeAllWorkloads,
} from "../engine/optimizationEngine.js";

import {
  PricingResolutionError,
} from "../engine/pricingResolver.js";

import {
  modelCatalog,
} from "../data/modelCatalog.js";

// ==========================================
// OPTIMIZE WORKLOADS
// ==========================================

export function optimizeWorkloads(
  req: Request,
  res: Response
): void {

  try {

    // Validate the incoming request.

    const validation =
      optimizationRequestSchema.safeParse(
        req.body
      );

    if (!validation.success) {

      res.status(400).json({
        success: false,

        code: "VALIDATION_ERROR",

        message:
          "Invalid optimization request.",

        errors: validation.error.issues.map(
          (issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })
        ),
      });

      return;
    }

    const { workloads, options } =
      validation.data;

    // Execute the deterministic cost engine.

    const result = optimizeAllWorkloads(
      workloads,
      modelCatalog,
      {
        includeCommitment:
          options?.includeCommitment ?? false,
      }
    );

    // Return the complete optimization report.

    res.status(200).json({
      success: true,

      message:
        "Optimization completed successfully.",

      data: result,
    });

  } catch (error: unknown) {

    // Handle unsupported models or token limits.

    if (error instanceof PricingResolutionError) {

      res.status(400).json({
        success: false,
        code: error.code,
        message: error.message,
      });

      return;
    }

    // Do not expose internal server details.

    console.error(
      "Optimization error:",
      error
    );

    res.status(500).json({
      success: false,

      code: "INTERNAL_SERVER_ERROR",

      message:
        "Unable to generate optimization results. Please try again.",
    });
  }
}
