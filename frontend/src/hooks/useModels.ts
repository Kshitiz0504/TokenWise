
import { useEffect, useState } from "react";
import axios from "axios";

import { modelService } from "../services/model.service";
import type { LLMModel } from "../types/model.types";

export function useModels() {
  const [models, setModels] = useState<LLMModel[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [pricingVersion, setPricingVersion] =
    useState<string | null>(null);

  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchModels() {
      try {
        setLoading(true);
        setError(null);

        const response = await modelService.getModels(
          undefined,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setModels(response.data);
          setPricingVersion(response.pricingVersion);
        }
      } catch (err) {
        if (controller.signal.aborted || axios.isCancel(err)) {
          return;
        }

        setError(
          "Unable to load AI models. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchModels();

    return () => {
      controller.abort();
    };
  }, [retryCount]);

  const retry = () => {
    setRetryCount((previous) => previous + 1);
  };

  return {
    models,
    loading,
    error,
    pricingVersion,
    retry,
  };
}
