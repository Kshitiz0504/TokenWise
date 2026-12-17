
import type { Request, Response } from "express";
import { z } from "zod";

import {
  modelCatalog,
  getModelById,
  PRICING_VERSION,
} from "../data/modelCatalog.js";

const providerSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
]);

// GET /api/models
export const getModels = (
  req: Request,
  res: Response
): void => {
  const provider = req.query.provider;

  let models = modelCatalog;

  if (provider !== undefined) {
    const result = providerSchema.safeParse(provider);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Invalid provider.",
        supportedProviders: providerSchema.options,
      });
      return;
    }

    models = modelCatalog.filter(
      (model) => model.provider === result.data
    );
  }

  res.status(200).json({
    success: true,
    pricingVersion: PRICING_VERSION,
    currency: "USD",
    pricingUnit: "per million tokens",
    count: models.length,
    data: models,
  });
};

// GET /api/models/:id
export const getModel = (
  req: Request<{ id: string }>,
  res: Response
): void => {
  const { id } = req.params;

  const model = getModelById(id);

  if (!model) {
    res.status(404).json({
      success: false,
      message: "Model not found.",
    });
    return;
  }

  res.status(200).json({
    success: true,
    pricingVersion: PRICING_VERSION,
    currency: "USD",
    pricingUnit: "per million tokens",
    data: model,
  });
};
