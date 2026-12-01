package com.capstone.healthprofile.dto;

public class AiProfileResponse {
    private Double bmi;
    private String bmiCategory;
    private String activityCategory;
    private String goalProfile;
    private String nutritionGuidance;
    private String exerciseGuidance;
    private String healthConsiderations;
    private String profileStatus;

    public Double getBmi() { return bmi; }
    public void setBmi(Double bmi) { this.bmi = bmi; }

    public String getBmiCategory() { return bmiCategory; }
    public void setBmiCategory(String bmiCategory) { this.bmiCategory = bmiCategory; }

    public String getActivityCategory() { return activityCategory; }
    public void setActivityCategory(String activityCategory) { this.activityCategory = activityCategory; }

    public String getGoalProfile() { return goalProfile; }
    public void setGoalProfile(String goalProfile) { this.goalProfile = goalProfile; }

    public String getNutritionGuidance() { return nutritionGuidance; }
    public void setNutritionGuidance(String nutritionGuidance) { this.nutritionGuidance = nutritionGuidance; }

    public String getExerciseGuidance() { return exerciseGuidance; }
    public void setExerciseGuidance(String exerciseGuidance) { this.exerciseGuidance = exerciseGuidance; }

    public String getHealthConsiderations() { return healthConsiderations; }
    public void setHealthConsiderations(String healthConsiderations) { this.healthConsiderations = healthConsiderations; }

    public String getProfileStatus() { return profileStatus; }
    public void setProfileStatus(String profileStatus) { this.profileStatus = profileStatus; }
}
