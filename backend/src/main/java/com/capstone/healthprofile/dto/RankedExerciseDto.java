package com.capstone.healthprofile.dto;

public record RankedExerciseDto(Integer rank, String name, String category, String level,
        Integer durationMin, String equipment, String impact, String muscleGroup) {}
