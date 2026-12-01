package com.capstone.healthprofile.service;

import com.capstone.healthprofile.dto.*;
import com.capstone.healthprofile.entity.HealthProfile;
import com.capstone.healthprofile.repository.HealthProfileRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.*;

@Service
public class HealthProfileService {

    private static final Logger log = LoggerFactory.getLogger(HealthProfileService.class);

    private final HealthProfileRepository repository;
    private final RestTemplate restTemplate;
    private final String aiUrl;

    public HealthProfileService(
            HealthProfileRepository repository,
            RestTemplate restTemplate,
            @Value("${ai.service.url:http://localhost:8000}") String aiUrl) {
        this.repository = repository;
        this.restTemplate = restTemplate;
        this.aiUrl = aiUrl;
    }

    public HealthProfile createProfile(HealthProfileRequest request) {
        log.info("Creating health profile for userId: {}", request.getUserId());
        AiProfileResponse aiResponse = callAiService(request);

        HealthProfile profile = new HealthProfile();
        profile.setUserId(request.getUserId());
        profile.setAge(request.getAge());
        profile.setGender(request.getGender().trim());
        profile.setHeightCm(request.getHeightCm());
        profile.setWeightKg(request.getWeightKg());
        profile.setActivityLevel(aiResponse.getActivityCategory());
        profile.setHealthHistory(request.getHealthHistory());
        profile.setFitnessGoal(request.getFitnessGoal().trim());
        profile.setDietaryPreference(request.getDietaryPreference().trim());
        profile.setBmi(aiResponse.getBmi());
        profile.setBmiCategory(aiResponse.getBmiCategory());
        profile.setGoalProfile(aiResponse.getGoalProfile());
        profile.setNutritionGuidance(aiResponse.getNutritionGuidance());
        profile.setExerciseGuidance(aiResponse.getExerciseGuidance());
        profile.setHealthConsiderations(aiResponse.getHealthConsiderations());
        profile.setProfileStatus(aiResponse.getProfileStatus());

        HealthProfile saved = repository.save(profile);
        log.info("Successfully persisted health profile with ID: {} for userId: {}", saved.getId(), saved.getUserId());
        return saved;
    }

    public HealthProfile getLatest(Long userId) {
        log.debug("Fetching latest health profile for userId: {}", userId);
        return repository.findTopByUserIdOrderByUpdatedAtDesc(userId)
                .orElseThrow(() -> new IllegalArgumentException("No health profile found for user: " + userId));
    }

    public List<HealthProfileResponse> getHistory(Long userId) {
        log.info("Retrieving health profile history for userId: {}", userId);
        List<HealthProfile> records = repository.findAllByUserIdOrderByCreatedAtAsc(userId);
        return records.stream().map(HealthProfileResponse::from).toList();
    }

    public NutritionPlanResponse getNutritionPlan(Long userId) {
        HealthProfile profile = getLatest(userId);
        log.info("Generating nutrition plan for userId: {}", userId);

        String url = aiUrl + "/predict/nutrition-plan";
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("userId", profile.getUserId());
        payload.put("age", profile.getAge());
        payload.put("gender", profile.getGender());
        payload.put("heightCm", profile.getHeightCm());
        payload.put("weightKg", profile.getWeightKg());
        payload.put("activityLevel", profile.getActivityLevel() != null ? profile.getActivityLevel() : "Moderate");
        payload.put("fitnessGoal", profile.getFitnessGoal() != null ? profile.getFitnessGoal() : "General Fitness");
        payload.put("dietaryPreference", profile.getDietaryPreference() != null ? profile.getDietaryPreference() : "Vegetarian");

        try {
            ResponseEntity<NutritionPlanResponse> response =
                    restTemplate.postForEntity(url, payload, NutritionPlanResponse.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return response.getBody();
            }
        } catch (RestClientException ex) {
            log.warn("AI service nutrition endpoint failed ({}), generating local fallback plan: {}", url, ex.getMessage());
        }

        return buildFallbackNutritionPlan(profile);
    }

    public WorkoutPlanResponse getWorkoutPlan(Long userId) {
        HealthProfile profile = getLatest(userId);
        log.info("Generating workout plan for userId: {}", userId);

        String url = aiUrl + "/predict/workout-plan";
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("userId", profile.getUserId());
        payload.put("fitnessGoal", profile.getFitnessGoal() != null ? profile.getFitnessGoal() : "General Fitness");
        payload.put("activityLevel", profile.getActivityLevel() != null ? profile.getActivityLevel() : "Moderate");
        payload.put("age", profile.getAge());
        payload.put("healthHistory", profile.getHealthHistory());
        payload.put("gender", profile.getGender());
        payload.put("heightCm", profile.getHeightCm());
        payload.put("weightKg", profile.getWeightKg());
        payload.put("dietaryPreference", profile.getDietaryPreference());

        try {
            ResponseEntity<WorkoutPlanResponse> response =
                    restTemplate.postForEntity(url, payload, WorkoutPlanResponse.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return response.getBody();
            }
        } catch (RestClientException ex) {
            log.warn("AI service workout endpoint failed ({}), generating local fallback plan: {}", url, ex.getMessage());
        }

        return buildFallbackWorkoutPlan(profile);
    }

    public SystemHealthResponse getSystemStatus() {
        Map<String, String> services = new LinkedHashMap<>();
        services.put("backend", "UP");

        try {
            repository.count();
            services.put("database", "UP (MySQL)");
        } catch (Exception e) {
            services.put("database", "DOWN (" + e.getMessage() + ")");
        }

        try {
            ResponseEntity<Map> aiCheck = restTemplate.getForEntity(aiUrl + "/health", Map.class);
            if (aiCheck.getStatusCode().is2xxSuccessful()) {
                services.put("aiService", "UP (FastAPI @ " + aiUrl + ")");
            } else {
                services.put("aiService", "UNAVAILABLE (HTTP " + aiCheck.getStatusCode() + ")");
            }
        } catch (Exception e) {
            services.put("aiService", "OFFLINE (Connection refused at " + aiUrl + ")");
        }

        return new SystemHealthResponse("ONLINE", Instant.now(), "0.2.0-MVP", services);
    }

    private AiProfileResponse callAiService(HealthProfileRequest request) {
        String url = aiUrl + "/predict/health-profile";
        try {
            ResponseEntity<AiProfileResponse> response =
                    restTemplate.postForEntity(url, request, AiProfileResponse.class);

            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                throw new IllegalStateException("AI service returned an invalid response");
            }
            return response.getBody();
        } catch (RestClientException ex) {
            throw new IllegalStateException(
                    "AI service is unavailable. Start FastAPI on " + aiUrl + " first.", ex);
        }
    }

    private NutritionPlanResponse buildFallbackNutritionPlan(HealthProfile profile) {
        double base = (10.0 * profile.getWeightKg()) + (6.25 * profile.getHeightCm()) - (5.0 * profile.getAge());
        double bmr = "Female".equalsIgnoreCase(profile.getGender()) ? base - 161 : base + 5;
        double tdee = bmr * 1.45;
        int targetCals = (int) Math.round(tdee);
        double proteinG = Math.round(profile.getWeightKg() * 1.6 * 10.0) / 10.0;
        double fatG = Math.round((targetCals * 0.25 / 9.0) * 10.0) / 10.0;
        double carbsG = Math.round(((targetCals - (proteinG * 4 + fatG * 9)) / 4.0) * 10.0) / 10.0;

        List<MealItemDto> meals = List.of(
                new MealItemDto("Energy Oatmeal & Mixed Berries", "Breakfast", (int)(targetCals * 0.25),
                        proteinG * 0.25, carbsG * 0.35, fatG * 0.25,
                        "Complex oats topped with seasonal fruits and seeds.",
                        List.of("Rolled Oats", "Almond Milk", "Blueberries", "Chia Seeds")),
                new MealItemDto("Balanced Quinoa & Veggie Protein Bowl", "Lunch", (int)(targetCals * 0.35),
                        proteinG * 0.35, carbsG * 0.40, fatG * 0.35,
                        "Complete amino acid grain bowl with healthy fats.",
                        List.of("Quinoa", "Mixed Greens", "Avocado", "Pumpkin Seeds")),
                new MealItemDto("Greek Yogurt or Plant Shake", "Snack", (int)(targetCals * 0.15),
                        proteinG * 0.15, carbsG * 0.10, fatG * 0.15,
                        "Quick amino acid top-up for sustained satiety.",
                        List.of("Greek Yogurt / Pea Protein", "Almonds")),
                new MealItemDto("Roasted Vegetables & Legume Medley", "Dinner", (int)(targetCals * 0.25),
                        proteinG * 0.25, carbsG * 0.15, fatG * 0.25,
                        "Restorative evening dinner promoting muscle recovery.",
                        List.of("Lentils", "Steamed Greens", "Sweet Potato", "Olive Oil"))
        );

        return new NutritionPlanResponse(
                profile.getUserId(), bmr, tdee, targetCals, proteinG, carbsG, fatG, 0,
                profile.getDietaryPreference(), meals,
                "Fallback Local Engine (Mifflin-St Jeor formula)",
                "Calculated locally using standard clinical expenditure formulas.",
                List.of(),
                "AI model ranking unavailable; baseline formulas are shown."
        );
    }

    private WorkoutPlanResponse buildFallbackWorkoutPlan(HealthProfile profile) {
        List<ExerciseItemDto> exercises = List.of(
                new ExerciseItemDto("Bodyweight or Dumbbell Squats", "Strength", 3, "10-12 reps", 12, "Beginner", "Legs, Glutes", "Maintain chest upright and track knees over toes."),
                new ExerciseItemDto("Push-Up Progression", "Strength", 3, "8-12 reps", 10, "Beginner", "Chest, Triceps, Core", "Keep hips in line with shoulders."),
                new ExerciseItemDto("Brisk Walking / Low-Impact Cardio", "Cardio", 1, "25 mins", 25, "Beginner", "Cardiovascular", "Sustain steady aerobic pace."),
                new ExerciseItemDto("Cat-Cow & Hamstring Stretch", "Mobility", 2, "10 reps", 8, "Beginner", "Spine, Hamstrings", "Deep fluid breaths through each stretch."),
                new ExerciseItemDto("Post-Workout Hydration & Gentle Walk", "Recovery", 1, "10 mins", 10, "Beginner", "Full Body", "Lower heart rate gradually.")
        );

        return new WorkoutPlanResponse(
                profile.getUserId(),
                profile.getFitnessGoal() != null ? profile.getFitnessGoal() : "General Fitness",
                "3-4 Day Balanced Weekly Movement Plan",
                4,
                exercises,
                "Rest at least 48 hours between strenuous sessions targeting the same muscle group.",
                "Fallback Local Engine (ACSM Guidelines)",
                "Standard baseline guidance applied as fallback.",
                List.of(),
                "AI model ranking unavailable; baseline guidance is shown."
        );
    }
}
