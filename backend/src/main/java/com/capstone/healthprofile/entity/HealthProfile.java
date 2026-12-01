package com.capstone.healthprofile.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "health_profiles")
public class HealthProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Integer age;

    @Column(nullable = false)
    private String gender;

    @Column(nullable = false)
    private Double heightCm;

    @Column(nullable = false)
    private Double weightKg;

    @Column(nullable = false)
    private Double bmi;

    @Column(nullable = false)
    private String bmiCategory;

    private String activityLevel;

    @Column(length = 2000)
    private String healthHistory;

    private String fitnessGoal;
    private String goalProfile;
    private String dietaryPreference;

    @Column(length = 2000)
    private String nutritionGuidance;

    @Column(length = 2000)
    private String exerciseGuidance;

    @Column(length = 2000)
    private String healthConsiderations;

    @Column(nullable = false)
    private String profileStatus;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public HealthProfile() {}

    @PrePersist
    public void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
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
    public Double getBmi() { return bmi; }
    public void setBmi(Double bmi) { this.bmi = bmi; }
    public String getBmiCategory() { return bmiCategory; }
    public void setBmiCategory(String bmiCategory) { this.bmiCategory = bmiCategory; }
    public String getActivityLevel() { return activityLevel; }
    public void setActivityLevel(String activityLevel) { this.activityLevel = activityLevel; }
    public String getHealthHistory() { return healthHistory; }
    public void setHealthHistory(String healthHistory) { this.healthHistory = healthHistory; }
    public String getFitnessGoal() { return fitnessGoal; }
    public void setFitnessGoal(String fitnessGoal) { this.fitnessGoal = fitnessGoal; }
    public String getGoalProfile() { return goalProfile; }
    public void setGoalProfile(String goalProfile) { this.goalProfile = goalProfile; }
    public String getDietaryPreference() { return dietaryPreference; }
    public void setDietaryPreference(String dietaryPreference) { this.dietaryPreference = dietaryPreference; }
    public String getNutritionGuidance() { return nutritionGuidance; }
    public void setNutritionGuidance(String nutritionGuidance) { this.nutritionGuidance = nutritionGuidance; }
    public String getExerciseGuidance() { return exerciseGuidance; }
    public void setExerciseGuidance(String exerciseGuidance) { this.exerciseGuidance = exerciseGuidance; }
    public String getHealthConsiderations() { return healthConsiderations; }
    public void setHealthConsiderations(String healthConsiderations) { this.healthConsiderations = healthConsiderations; }
    public String getProfileStatus() { return profileStatus; }
    public void setProfileStatus(String profileStatus) { this.profileStatus = profileStatus; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
