package com.capstone.healthprofile.dto;

import java.util.List;

public record WorkoutPlanResponse(
        Long userId,
        String fitnessGoal,
        String weeklyGoalSummary,
        Integer targetDaysPerWeek,
        List<ExerciseItemDto> recommendedRoutines,
        String recoveryNotes,
        String engineType,
        String academicDisclaimer,
        List<RankedExerciseDto> rankedExercises,
        String modelNotice
) {}

