
import {
  useState,
  useRef,
  useEffect,
} from "react";

import axios from "axios";

import {
  optimizationService,
} from "../services/optimization.service";

import type {
  OptimizationRequest,
} from "../types/workload.types";

import type {
  OptimizationSummary,
  OptimizationOptions,
  OptimizationApiError,
} from "../types/optimization.types";

export function useOptimization() {

  const [result, setResult] =
    useState<OptimizationSummary | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const controllerRef =
    useRef<AbortController | null>(null);

  // Cancel pending requests when unmounting.
  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  async function calculateOptimization(
    payload: OptimizationRequest,
    options: OptimizationOptions = {}
  ): Promise<void> {

    // Cancel any previous optimization request.
    controllerRef.current?.abort();

    const controller = new AbortController();

    controllerRef.current = controller;

    setLoading(true);
    setError(null);
    setResult(null);

    try {

      const response =
        await optimizationService.calculateOptimization(
          payload,
          options,
          controller.signal
        );

      if (!controller.signal.aborted) {
        setResult(response.data);
      }

    } catch (err: unknown) {

      if (
        controller.signal.aborted ||
        axios.isCancel(err)
      ) {
        return;
      }

      if (
        axios.isAxiosError<OptimizationApiError>(
          err
        )
      ) {

        if (err.code === "ECONNABORTED") {
          setError(
            "The request timed out. Please try again."
          );

          return;
        }

        if (!err.response) {
          setError(
            "Unable to connect to the optimization server. Please check your connection and try again."
          );

          return;
        }

        const apiError = err.response.data;

        const validationErrors =
          apiError?.errors
            ?.map(
              (issue) =>
                `${issue.field}: ${issue.message}`
            )
            .join("; ");

        setError(
          validationErrors ||
          apiError?.message ||
          "Unable to optimize costs. Please try again."
        );

      } else {

        setError(
          "An unexpected error occurred."
        );
      }

    } finally {

      if (
        !controller.signal.aborted &&
        controllerRef.current === controller
      ) {
        setLoading(false);
        controllerRef.current = null;
      }
    }
  }

  function clearResults() {

    controllerRef.current?.abort();
    controllerRef.current = null;

    setResult(null);
    setError(null);
    setLoading(false);
  }

  return {
    result,
    loading,
    error,
    calculateOptimization,
    clearResults,
  };
}
