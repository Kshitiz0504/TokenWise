
import api from "./api";

import type {
  Provider,
  ModelsResponse,
  ModelResponse,
} from "../types/model.types";

export const modelService = {
  async getModels(
    provider?: Provider,
    signal?: AbortSignal
  ): Promise<ModelsResponse> {
    const response = await api.get<ModelsResponse>(
      "/models",
      {
        params: provider ? { provider } : undefined,
        signal,
      }
    );

    return response.data;
  },

  async getModel(
    modelId: string
  ): Promise<ModelResponse> {
    const response = await api.get<ModelResponse>(
      `/models/${encodeURIComponent(modelId)}`
    );

    return response.data;
  },
};
