package com.capstone.healthprofile.controller;

import com.capstone.healthprofile.dto.*;
import com.capstone.healthprofile.service.HealthProfileService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/health-profiles")
@Validated
public class HealthProfileController {

    private final HealthProfileService service;

    public HealthProfileController(HealthProfileService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<HealthProfileResponse> create(@Valid @RequestBody HealthProfileRequest request) {
        return ResponseEntity.ok(HealthProfileResponse.from(service.createProfile(request)));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<HealthProfileResponse> getLatest(@PathVariable @Positive Long userId) {
        return ResponseEntity.ok(HealthProfileResponse.from(service.getLatest(userId)));
    }

    @GetMapping("/{userId}/history")
    public ResponseEntity<List<HealthProfileResponse>> getHistory(@PathVariable @Positive Long userId) {
        return ResponseEntity.ok(service.getHistory(userId));
    }

    @GetMapping("/{userId}/nutrition-plan")
    public ResponseEntity<NutritionPlanResponse> getNutritionPlan(@PathVariable @Positive Long userId) {
        return ResponseEntity.ok(service.getNutritionPlan(userId));
    }

    @GetMapping("/{userId}/workout-plan")
    public ResponseEntity<WorkoutPlanResponse> getWorkoutPlan(@PathVariable @Positive Long userId) {
        return ResponseEntity.ok(service.getWorkoutPlan(userId));
    }

    @GetMapping("/system-status")
    public ResponseEntity<SystemHealthResponse> getSystemStatus() {
        return ResponseEntity.ok(service.getSystemStatus());
    }
}
