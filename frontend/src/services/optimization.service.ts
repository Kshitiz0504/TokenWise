
import api from "./api";

import type {
  OptimizationRequest,
} from "../types/workload.types";

import type {
  BaselineResponse,
} from "../types/cost.types";

import type {
  OptimizationApiResponse,
  OptimizationOptions,
} from "../types/optimization.types";

export const optimizationService = {

  // Existing baseline calculation.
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

  // Complete cost optimization.
  async calculateOptimization(
    payload: OptimizationRequest,
    options: OptimizationOptions = {},
    signal?: AbortSignal
  ): Promise<OptimizationApiResponse> {

    const response =
      await api.post<OptimizationApiResponse>(
        "/optimize",
        {
          workloads: payload.workloads,
          options: {
            includeCommitment:
              options.includeCommitment ?? false,
          },
        },
        { signal }
      );

    return response.data;
  },
};
