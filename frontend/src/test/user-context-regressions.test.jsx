import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import NutritionPage from "../components/nutrition/NutritionPage";
import FitnessPage from "../components/fitness/FitnessPage";
import ProgressPage from "../components/progress/ProgressPage";
import SettingsPage from "../components/settings/SettingsPage";

const profile = {
  userId: 1,
  age: 30,
  gender: "Other",
  heightCm: 175,
  weightKg: 70,
  activityLevel: "Moderate",
  fitnessGoal: "General Fitness",
  dietaryPreference: "Vegetarian",
  bmi: 22.86,
  bmiCategory: "Normal",
  goalProfile: "General Fitness",
};

const nutritionPlan = {
  dailyCalorieTarget: 2100,
  proteinG: 150,
  carbsG: 230,
  fatG: 70,
  meals: [{ mealType: "Breakfast", calories: 500, proteinG: 30, carbsG: 55, fatG: 15, name: "Oats", description: "Balanced breakfast" }],
};

const workoutPlan = {
  targetDaysPerWeek: 3,
  weeklyGoalSummary: "General fitness foundation",
  recoveryNotes: "Take a rest day between strength sessions.",
  recommendedRoutines: [{ category: "Strength", difficulty: "Beginner", name: "Squat", sets: 3, reps: "8-10", durationMin: 20, targetMuscle: "Legs", instructions: "Move with control." }],
};

describe("user context regressions", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it.each([
    [NutritionPage, "Health Profile Required"],
    [FitnessPage, "Health Profile Required"],
  ])("does not render a profile belonging to another active user", (Page, emptyStateTitle) => {
    global.fetch = vi.fn();
    render(<Page profile={profile} activeUserId={2} onNavigate={vi.fn()} />);

    expect(screen.getByText(emptyStateTitle)).toBeInTheDocument();
    expect(screen.queryByText(/User #1/)).not.toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("does not show meal-plan success when generation fails", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false });
    render(<NutritionPage profile={profile} activeUserId={1} onNavigate={vi.fn()} />);

    const generateButton = await screen.findByRole("button", { name: "Generate Meal Plan" });
    fireEvent.click(generateButton);

    await waitFor(() => {
      expect(screen.getByText("Unable to fetch nutrition plan from backend.")).toBeInTheDocument();
    });
    expect(screen.queryByText("Fresh nutrition plan synthesized from AI baseline engine.")).not.toBeInTheDocument();
  });

  it("shows a retryable error state when the Nutrition request fails", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false });
    render(<NutritionPage profile={profile} activeUserId={1} onNavigate={vi.fn()} />);

    expect(await screen.findByText("Nutrition Plan Unavailable")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("shows an honest empty state for a successful empty Nutrition response", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    render(<NutritionPage profile={profile} activeUserId={1} onNavigate={vi.fn()} />);

    expect(await screen.findByText("No Nutrition Plan Available")).toBeInTheDocument();
    expect(screen.queryByText("2200")).not.toBeInTheDocument();
    expect(screen.queryByText("140")).not.toBeInTheDocument();
  });

  it("retries Nutrition and renders the plan after a later success", async () => {
    global.fetch = vi.fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: true, json: async () => nutritionPlan });
    render(<NutritionPage profile={profile} activeUserId={1} onNavigate={vi.fn()} />);

    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Oats")).toBeInTheDocument();
  });

  it("shows a retryable error state when the Fitness request fails", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false });
    render(<FitnessPage profile={profile} activeUserId={1} onNavigate={vi.fn()} />);

    expect(await screen.findByText("Workout Plan Unavailable")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("shows an honest empty state for a successful empty Fitness response", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    render(<FitnessPage profile={profile} activeUserId={1} onNavigate={vi.fn()} />);

    expect(await screen.findByText("No Workout Plan Available")).toBeInTheDocument();
    expect(screen.queryByText("4")).not.toBeInTheDocument();
    expect(screen.queryByText("General Fitness Focus Routine")).not.toBeInTheDocument();
  });

  it("retries Fitness and renders the plan after a later success", async () => {
    global.fetch = vi.fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: true, json: async () => workoutPlan });
    render(<FitnessPage profile={profile} activeUserId={1} onNavigate={vi.fn()} />);

    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    expect(await screen.findByText("General fitness foundation")).toBeInTheDocument();
  });

  it("synchronizes the Settings user field when the active user changes", () => {
    const { rerender } = render(
      <SettingsPage activeUserId={1} onUserIdChange={vi.fn()} systemStatus={null} />
    );
    rerender(
      <SettingsPage activeUserId={7} onUserIdChange={vi.fn()} systemStatus={null} />
    );

    expect(screen.getByLabelText("Active User ID")).toHaveValue(7);
  });

  it("resets the Progress check-in fields when the active user changes", async () => {
    const { rerender } = render(
      <ProgressPage profile={profile} activeUserId={1} history={[]} onNavigate={vi.fn()} />
    );
    fireEvent.click(screen.getByRole("button", { name: "Log New Measurement" }));
    expect(screen.getByLabelText(/Current Weight \(kg\)/)).toHaveValue(70);

    const nextProfile = { ...profile, userId: 7, weightKg: 82, activityLevel: "High" };
    rerender(
      <ProgressPage profile={nextProfile} activeUserId={7} history={[]} onNavigate={vi.fn()} />
    );
    fireEvent.click(screen.getByRole("button", { name: "Log New Measurement" }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Current Weight \(kg\)/)).toHaveValue(82);
      expect(screen.getByLabelText("Current Activity Level")).toHaveValue("High");
    });
  });
});
