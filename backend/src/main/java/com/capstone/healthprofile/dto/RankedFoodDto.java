package com.capstone.healthprofile.dto;

public record RankedFoodDto(Integer rank, String name, String mealType, String category,
        Integer calories, Double proteinG, Double carbsG, Double fatG, Double fiberG) {}
