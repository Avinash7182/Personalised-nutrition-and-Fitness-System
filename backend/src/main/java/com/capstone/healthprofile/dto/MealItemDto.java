package com.capstone.healthprofile.dto;

import java.util.List;

public record MealItemDto(
        String name,
        String mealType,
        Integer calories,
        Double proteinG,
        Double carbsG,
        Double fatG,
        String description,
        List<String> ingredients
) {}

