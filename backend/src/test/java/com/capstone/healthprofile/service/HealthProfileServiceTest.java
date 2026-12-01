package com.capstone.healthprofile.service;

import com.capstone.healthprofile.dto.*;
import com.capstone.healthprofile.entity.HealthProfile;
import com.capstone.healthprofile.repository.HealthProfileRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HealthProfileServiceTest {

    @Mock
    private HealthProfileRepository repository;

    @Mock
    private RestTemplate restTemplate;

    private HealthProfileService service;

    @BeforeEach
    void setUp() {
        service = new HealthProfileService(repository, restTemplate, "http://localhost:8000");
    }

    @Test
    @DisplayName("createProfile calls AI service and persists entity")
    void testCreateProfileSuccess() {
        HealthProfileRequest request = new HealthProfileRequest();
        request.setUserId(1L);
        request.setAge(25);
        request.setGender("Male");
        request.setHeightCm(180.0);
        request.setWeightKg(75.0);
        request.setActivityLevel("Moderate");
        request.setFitnessGoal("Muscle Gain");
        request.setDietaryPreference("Non-Vegetarian");

        AiProfileResponse aiResponse = new AiProfileResponse();
        aiResponse.setBmi(23.15);
        aiResponse.setBmiCategory("Normal");
        aiResponse.setActivityCategory("Moderate");
        aiResponse.setGoalProfile("Muscle Gain");
        aiResponse.setNutritionGuidance("Protein focused");
        aiResponse.setExerciseGuidance("Strength split");
        aiResponse.setHealthConsiderations("Safe to proceed");
        aiResponse.setProfileStatus("Created");

        when(restTemplate.postForEntity(eq("http://localhost:8000/predict/health-profile"), any(), eq(AiProfileResponse.class)))
                .thenReturn(ResponseEntity.ok(aiResponse));

        when(repository.save(any(HealthProfile.class))).thenAnswer(invocation -> {
            HealthProfile p = invocation.getArgument(0);
            return p;
        });

        HealthProfile result = service.createProfile(request);

        assertNotNull(result);
        assertEquals(1L, result.getUserId());
        assertEquals(23.15, result.getBmi());
        assertEquals("Normal", result.getBmiCategory());
        verify(repository, times(1)).save(any(HealthProfile.class));
    }

    @Test
    @DisplayName("getLatest returns profile when found")
    void testGetLatestFound() {
        HealthProfile profile = new HealthProfile();
        profile.setUserId(1L);
        profile.setBmi(22.5);

        when(repository.findTopByUserIdOrderByUpdatedAtDesc(1L)).thenReturn(Optional.of(profile));

        HealthProfile result = service.getLatest(1L);
        assertEquals(1L, result.getUserId());
        assertEquals(22.5, result.getBmi());
    }

    @Test
    @DisplayName("getLatest throws IllegalArgumentException when not found")
    void testGetLatestNotFound() {
        when(repository.findTopByUserIdOrderByUpdatedAtDesc(99L)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> service.getLatest(99L));
    }

    @Test
    @DisplayName("getHistory returns list of historical profiles")
    void testGetHistory() {
        HealthProfile p1 = new HealthProfile();
        p1.setUserId(1L);
        p1.setWeightKg(80.0);
        p1.setBmi(25.0);
        p1.setBmiCategory("Overweight");
        p1.setProfileStatus("Created");

        HealthProfile p2 = new HealthProfile();
        p2.setUserId(1L);
        p2.setWeightKg(76.0);
        p2.setBmi(23.7);
        p2.setBmiCategory("Normal");
        p2.setProfileStatus("Created");

        when(repository.findAllByUserIdOrderByCreatedAtAsc(1L)).thenReturn(List.of(p1, p2));

        List<HealthProfileResponse> history = service.getHistory(1L);
        assertEquals(2, history.size());
        assertEquals(80.0, history.get(0).weightKg());
        assertEquals(76.0, history.get(1).weightKg());
    }

    @Test
    @DisplayName("getNutritionPlan falls back gracefully when AI service is unavailable")
    void testGetNutritionPlanFallback() {
        HealthProfile profile = new HealthProfile();
        profile.setUserId(1L);
        profile.setAge(30);
        profile.setGender("Male");
        profile.setHeightCm(175.0);
        profile.setWeightKg(70.0);
        profile.setActivityLevel("Moderate");
        profile.setFitnessGoal("Weight Loss");
        profile.setDietaryPreference("Vegetarian");

        when(repository.findTopByUserIdOrderByUpdatedAtDesc(1L)).thenReturn(Optional.of(profile));
        when(restTemplate.postForEntity(contains("/predict/nutrition-plan"), any(), eq(NutritionPlanResponse.class)))
                .thenThrow(new RestClientException("AI service down"));

        NutritionPlanResponse plan = service.getNutritionPlan(1L);
        assertNotNull(plan);
        assertTrue(plan.dailyCalorieTarget() > 1000);
        assertFalse(plan.meals().isEmpty());
    }

    @Test
    @DisplayName("getWorkoutPlan forwards stored profile features and preserves ranked exercises")
    void testGetWorkoutPlanForwardsProfileFeatures() {
        HealthProfile profile = new HealthProfile();
        profile.setUserId(7L);
        profile.setAge(30);
        profile.setGender("Female");
        profile.setHeightCm(175.0);
        profile.setWeightKg(70.0);
        profile.setActivityLevel("Moderate");
        profile.setFitnessGoal("General Fitness");
        profile.setDietaryPreference("Vegetarian");
        RankedExerciseDto ranked = new RankedExerciseDto(
                1, "Brisk walking", "Cardio", "Beginner", 25, "none", "low", "full_body");
        WorkoutPlanResponse response = new WorkoutPlanResponse(
                7L, "General Fitness", "Baseline week", 3, List.of(), "Recovery guidance",
                "Baseline + ML ranking", "Prototype output", List.of(ranked), "Model limitations");
        when(repository.findTopByUserIdOrderByUpdatedAtDesc(7L)).thenReturn(Optional.of(profile));
        when(restTemplate.postForEntity(
                eq("http://localhost:8000/predict/workout-plan"), any(), eq(WorkoutPlanResponse.class)))
                .thenReturn(ResponseEntity.ok(response));

        WorkoutPlanResponse result = service.getWorkoutPlan(7L);
        assertEquals(List.of(ranked), result.rankedExercises());

        @SuppressWarnings("unchecked")
        org.mockito.ArgumentCaptor<java.util.Map<String, Object>> payloadCaptor =
                org.mockito.ArgumentCaptor.forClass(java.util.Map.class);
        verify(restTemplate).postForEntity(
                eq("http://localhost:8000/predict/workout-plan"), payloadCaptor.capture(),
                eq(WorkoutPlanResponse.class));
        assertEquals("Female", payloadCaptor.getValue().get("gender"));
        assertEquals(175.0, payloadCaptor.getValue().get("heightCm"));
        assertEquals(70.0, payloadCaptor.getValue().get("weightKg"));
        assertEquals("Vegetarian", payloadCaptor.getValue().get("dietaryPreference"));
    }
}

