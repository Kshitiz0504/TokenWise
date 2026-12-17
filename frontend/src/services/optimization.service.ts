
import api from "./api";

import type {
  OptimizationRequest,
} from "../types/workload.types";

import type {
  BaselineResponse,
} from "../types/cost.types";

export const optimizationService = {
  async calculateBaseline(
    payload: OptimizationRequest,
    signal?: AbortSignal
  ): Promise<BaselineResponse> {
    const response = await api.post<BaselineResponse>(
      "/optimize/baseline",
      payload,
      { signal }
    );

    return response.data;
  },
};
