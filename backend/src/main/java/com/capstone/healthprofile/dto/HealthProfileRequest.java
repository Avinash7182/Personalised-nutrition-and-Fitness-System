package com.capstone.healthprofile.dto;

import jakarta.validation.constraints.*;

public class HealthProfileRequest {

    @NotNull @Positive
    private Long userId;

    @NotNull @Min(13) @Max(100)
    private Integer age;

    @NotBlank @Size(max = 30)
    private String gender;

    @NotNull @DecimalMin("100.0") @DecimalMax("250.0")
    private Double heightCm;

    @NotNull @DecimalMin("25.0") @DecimalMax("300.0")
    private Double weightKg;

    @NotBlank
    private String activityLevel;

    @Size(max = 2000)
    private String healthHistory;

    @NotBlank @Size(max = 80)
    private String fitnessGoal;

    @NotBlank @Size(max = 80)
    private String dietaryPreference;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public Double getHeightCm() { return heightCm; }
    public void setHeightCm(Double heightCm) { this.heightCm = heightCm; }
    public Double getWeightKg() { return weightKg; }
    public void setWeightKg(Double weightKg) { this.weightKg = weightKg; }
    public String getActivityLevel() { return activityLevel; }
    public void setActivityLevel(String activityLevel) { this.activityLevel = activityLevel; }
    public String getHealthHistory() { return healthHistory; }
    public void setHealthHistory(String healthHistory) { this.healthHistory = healthHistory; }
    public String getFitnessGoal() { return fitnessGoal; }
    public void setFitnessGoal(String fitnessGoal) { this.fitnessGoal = fitnessGoal; }
    public String getDietaryPreference() { return dietaryPreference; }
    public void setDietaryPreference(String dietaryPreference) { this.dietaryPreference = dietaryPreference; }
}
