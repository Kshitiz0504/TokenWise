
import { useEffect, useState } from "react";
import { z } from "zod";

import type { Workload } from "../types/workload.types";

import {
  createDefaultWorkload,
  MAX_WORKLOADS,
  WORKLOAD_STORAGE_KEY,
} from "../constants/workload.constants";

import { workloadSchema } from "../utils/workloadValidation";

// Allow incomplete drafts to be restored.
const draftSchema = workloadSchema.extend({
  name: z.string().max(100),
  modelId: z.string(),
});

const storedWorkloadsSchema = z
  .array(draftSchema)
  .min(1)
  .max(MAX_WORKLOADS)
  .refine(
    (items) =>
      new Set(items.map((item) => item.id)).size ===
      items.length,
    "Duplicate workload IDs."
  );

function loadWorkloads(): Workload[] {
  try {
    const saved = localStorage.getItem(
      WORKLOAD_STORAGE_KEY
    );

    if (saved) {
      const parsed = JSON.parse(saved);

      const result =
        storedWorkloadsSchema.safeParse(parsed);

      if (result.success) {
        return result.data;
      }
    }
  } catch (error) {
    console.warn(
      "Unable to restore saved workloads.",
      error
    );
  }

  return [createDefaultWorkload()];
}

export function useWorkloads() {
  const [workloads, setWorkloads] =
    useState<Workload[]>(loadWorkloads);

  const [storageError, setStorageError] =
    useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        WORKLOAD_STORAGE_KEY,
        JSON.stringify(workloads)
      );
    } catch (error) {
      console.warn(
        "Unable to save workloads.",
        error
      );
    }
  }, [workloads]);

  function addWorkload() {
    setWorkloads((previous) => {
      if (previous.length >= MAX_WORKLOADS) {
        return previous;
      }

      return [
        ...previous,
        createDefaultWorkload(),
      ];
    });
  }

  function removeWorkload(id: string) {
    setWorkloads((previous) => {
      if (previous.length <= 1) {
        return previous;
      }

      return previous.filter(
        (workload) => workload.id !== id
      );
    });
  }

  function updateWorkload(
    id: string,
    updates: Partial<Omit<Workload, "id">>
  ) {
    setWorkloads((previous) =>
      previous.map((workload) =>
        workload.id === id
          ? { ...workload, ...updates }
          : workload
      )
    );
  }

  function duplicateWorkload(id: string) {
    setWorkloads((previous) => {
      if (previous.length >= MAX_WORKLOADS) {
        return previous;
      }

      const original = previous.find(
        (workload) => workload.id === id
      );

      if (!original) {
        return previous;
      }

      const duplicate: Workload = {
        ...original,
        id: crypto.randomUUID(),
        name: original.name
          ? `${original.name.slice(0, 93)} (Copy)`
          : "",
      };

      return [...previous, duplicate];
    });
  }

  function resetWorkloads() {
    setWorkloads([createDefaultWorkload()]);
    setStorageError(null);
  }

  function checkStorage() {
    try {
      localStorage.setItem(
        WORKLOAD_STORAGE_KEY,
        JSON.stringify(workloads)
      );

      setStorageError(null);
      return true;
    } catch {
      setStorageError(
        "Unable to save your configuration locally."
      );

      return false;
    }
  }

  return {
    workloads,
    addWorkload,
    removeWorkload,
    updateWorkload,
    duplicateWorkload,
    resetWorkloads,
    checkStorage,
    storageError,
    canAddMore: workloads.length < MAX_WORKLOADS,
  };
}
