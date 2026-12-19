
import { describe, expect, it } from "vitest";

import {
  optimizeCommitment,
  DEFAULT_COMMITMENT_DISCOUNT,
} from "../engine/commitmentOptimizer.js";

describe("Committed Capacity Optimizer", () => {

  it("uses the default discount of 20%", () => {
    expect(DEFAULT_COMMITMENT_DISCOUNT)
      .toBe(0.2);
  });

  it("calculates full commitment savings correctly", () => {
    const result = optimizeCommitment(900);

    expect(result.applied).toBe(true);

    expect(result.originalMonthlyCost)
      .toBe(900);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(720);

    expect(result.monthlySavings)
      .toBeCloseTo(180);

    expect(result.annualSavings)
      .toBeCloseTo(2160);

    expect(result.savingsPercent)
      .toBeCloseTo(20);
  });

  it("supports partial commitment", () => {
    const result = optimizeCommitment(1000, 50);

    expect(result.applied).toBe(true);

    expect(result.committedMonthlyCost)
      .toBeCloseTo(400);

    expect(result.uncommittedMonthlyCost)
      .toBeCloseTo(500);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(900);

    expect(result.monthlySavings)
      .toBeCloseTo(100);
  });

  it("supports custom discount rates", () => {
    const result = optimizeCommitment(
      1000,
      100,
      0.15
    );

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(850);

    expect(result.monthlySavings)
      .toBeCloseTo(150);
  });

  it("handles zero monthly spending", () => {
    const result = optimizeCommitment(0);

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);
    expect(result.savingsPercent).toBe(0);
  });

  it("handles zero committed share", () => {
    const result = optimizeCommitment(900, 0);

    expect(result.applied).toBe(false);

    expect(result.optimizedMonthlyCost)
      .toBe(900);
  });

  it("handles zero discount", () => {
    const result = optimizeCommitment(
      900,
      100,
      0
    );

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);
  });

  it("rejects invalid monthly costs", () => {
    for (const cost of [-100, NaN, Infinity]) {
      expect(() =>
        optimizeCommitment(cost)
      ).toThrow();
    }
  });

  it("rejects invalid commitment percentages", () => {
    for (const percent of [-1, 101, NaN, Infinity]) {
      expect(() =>
        optimizeCommitment(900, percent)
      ).toThrow();
    }
  });

  it("rejects invalid discount rates", () => {
    for (const rate of [-0.1, 1, 1.1, NaN, Infinity]) {
      expect(() =>
        optimizeCommitment(900, 100, rate)
      ).toThrow();
    }
  });

  it("does not double count committed spending", () => {
    const result = optimizeCommitment(1000, 60);

    expect(
      result.committedMonthlyCost +
      result.uncommittedMonthlyCost
    ).toBeCloseTo(result.optimizedMonthlyCost);

    expect(
      result.optimizedMonthlyCost +
      result.monthlySavings
    ).toBeCloseTo(result.originalMonthlyCost);
  });

  it("clearly identifies the discount as fictional", () => {
    const result = optimizeCommitment(900);

    expect(
      result.assumptions.some(
        (assumption) =>
          assumption.includes("fictional")
      )
    ).toBe(true);
  });
});
