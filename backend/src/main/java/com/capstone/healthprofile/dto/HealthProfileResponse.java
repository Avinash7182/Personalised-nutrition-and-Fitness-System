package com.capstone.healthprofile.dto;

import com.capstone.healthprofile.entity.HealthProfile;

import java.time.LocalDateTime;

public record HealthProfileResponse(
        Long id,
        Long userId,
        Integer age,
        String gender,
        Double heightCm,
        Double weightKg,
        Double bmi,
        String bmiCategory,
        String activityLevel,
        String fitnessGoal,
        String goalProfile,
        String dietaryPreference,
        String healthHistory,
        String nutritionGuidance,
        String exerciseGuidance,
        String healthConsiderations,
        String profileStatus,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {

    public static HealthProfileResponse from(HealthProfile profile) {
        return new HealthProfileResponse(
                profile.getId(), profile.getUserId(), profile.getAge(), profile.getGender(),
                profile.getHeightCm(), profile.getWeightKg(), profile.getBmi(), profile.getBmiCategory(),
                profile.getActivityLevel(), profile.getFitnessGoal(), profile.getGoalProfile(),
                profile.getDietaryPreference(), profile.getHealthHistory(), profile.getNutritionGuidance(),
                profile.getExerciseGuidance(), profile.getHealthConsiderations(), profile.getProfileStatus(),
                profile.getCreatedAt(), profile.getUpdatedAt());
    }
}