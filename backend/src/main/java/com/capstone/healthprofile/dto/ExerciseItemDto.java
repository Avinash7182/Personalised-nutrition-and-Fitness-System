package com.capstone.healthprofile.dto;

public record ExerciseItemDto(
        String name,
        String category,
        Integer sets,
        String reps,
        Integer durationMin,
        String difficulty,
        String targetMuscle,
        String instructions
) {}

