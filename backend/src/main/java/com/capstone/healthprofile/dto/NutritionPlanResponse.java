package com.capstone.healthprofile.dto;

import java.util.List;

public record NutritionPlanResponse(
        Long userId,
        Double bmr,
        Double tdee,
        Integer dailyCalorieTarget,
        Double proteinG,
        Double carbsG,
        Double fatG,
        Integer goalAdjustmentKcal,
        String dietaryPreference,
        List<MealItemDto> meals,
        String engineType,
        String academicDisclaimer,
        List<RankedFoodDto> rankedFoods,
        String modelNotice
) {}

