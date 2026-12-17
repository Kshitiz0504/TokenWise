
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
  BaselineSummary,
  OptimizationErrorResponse,
} from "../types/cost.types";

export function useOptimization() {
  const [result, setResult] =
    useState<BaselineSummary | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const controllerRef =
    useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  async function calculateBaseline(
    payload: OptimizationRequest
  ) {
    // Cancel any previous request.
    controllerRef.current?.abort();

    const controller = new AbortController();

    controllerRef.current = controller;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response =
        await optimizationService.calculateBaseline(
          payload,
          controller.signal
        );

      if (!controller.signal.aborted) {
        setResult(response.data);
      }

    } catch (err) {
      if (
        controller.signal.aborted ||
        axios.isCancel(err)
      ) {
        return;
      }

      if (
        axios.isAxiosError<OptimizationErrorResponse>(
          err
        )
      ) {
        setError(
          err.response?.data?.message ||
          "Unable to calculate costs. Please try again."
        );
      } else {
        setError(
          "An unexpected error occurred."
        );
      }

    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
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
    calculateBaseline,
    clearResults,
  };
}
