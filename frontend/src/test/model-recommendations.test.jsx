import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import NutritionPage from "../components/nutrition/NutritionPage";
import FitnessPage from "../components/fitness/FitnessPage";

const profile = {
  userId: 1, age: 30, gender: "Female", heightCm: 175, weightKg: 70,
  activityLevel: "Moderate", fitnessGoal: "General Fitness", dietaryPreference: "Vegetarian",
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("model-ranked recommendations", () => {
  it("shows ranked foods and labels the catalog values", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({
      dailyCalorieTarget: 2100, proteinG: 150, carbsG: 230, fatG: 70, meals: [],
      rankedFoods: [{ rank: 1, name: "Oats", mealType: "Breakfast", category: "Grain",
        calories: 389, proteinG: 16.9, carbsG: 66.3, fatG: 6.9, fiberG: 10.6 }],
      modelNotice: "Serving basis unverified; allergen filters not applied.",
    }) });
    render(<NutritionPage profile={profile} activeUserId={1} onNavigate={vi.fn()} />);
    expect(await screen.findByText("Model-Ranked Food Suggestions")).toBeInTheDocument();
    expect(screen.getByText("Oats")).toBeInTheDocument();
    expect(screen.getAllByText(/serving basis unverified/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/not a portioned recipe/i)).toBeInTheDocument();
  });

  it("shows ranked exercises without presenting sets or reps as model outputs", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({
      targetDaysPerWeek: 3, weeklyGoalSummary: "Baseline week", recoveryNotes: "Recovery guidance.",
      recommendedRoutines: [],
      rankedExercises: [{ rank: 1, name: "Brisk walking", category: "Cardio", level: "Beginner",
        durationMin: 25, equipment: "none", impact: "low", muscleGroup: "full_body" }],
      modelNotice: "Equipment and experience defaulted.",
    }) });
    render(<FitnessPage profile={profile} activeUserId={1} onNavigate={vi.fn()} />);
    expect(await screen.findByText("Brisk walking")).toBeInTheDocument();
    expect(screen.getByText("Equipment")).toBeInTheDocument();
    expect(screen.getByText("Impact")).toBeInTheDocument();
    expect(screen.getByText(/sets and repetitions are not provided/i)).toBeInTheDocument();
    expect(screen.queryByText("Sets")).not.toBeInTheDocument();
  });
});
