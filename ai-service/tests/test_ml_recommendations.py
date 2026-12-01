import unittest

from app import NutritionPlanRequest, WorkoutPlanRequest, predict_nutrition_plan, predict_workout_plan
from ml_recommendations import build_model_profile


class ModelIntegrationTests(unittest.TestCase):
    def test_profile_mapping(self):
        profile, notice = build_model_profile(
            age=30, weight_kg=70, height_cm=175, activity="Very High",
            goal="Muscle Gain", gender="Male", diet="Pescatarian",
        )
        self.assertEqual(profile["goal"], "weight_gain")
        self.assertEqual(profile["activity"], "high")
        self.assertEqual(profile["diet"], "vegetarian")
        self.assertEqual(profile["equipment"], "none")
        self.assertIn("Pescatarian", notice)

    def test_out_of_domain_profiles_keep_baseline_output(self):
        plan = predict_nutrition_plan(NutritionPlanRequest(
            userId=11, age=70, gender="Female", heightCm=165, weightKg=65,
            activityLevel="Moderate", fitnessGoal="Weight Maintenance",
            dietaryPreference="Vegetarian",
        ))
        self.assertEqual(plan.rankedFoods, [])
        self.assertIn("outside the model training data ranges", plan.modelNotice)
        self.assertTrue(plan.meals)

    def test_existing_nutrition_endpoint_includes_ranked_foods(self):
        plan = predict_nutrition_plan(NutritionPlanRequest(
            userId=12, age=30, gender="Female", heightCm=175, weightKg=70,
            activityLevel="Moderate", fitnessGoal="General Fitness",
            dietaryPreference="Vegetarian",
        ))
        self.assertGreater(len(plan.rankedFoods), 0)
        self.assertEqual(plan.rankedFoods[0].rank, 1)
        self.assertIn("rule-generated", plan.academicDisclaimer)

    def test_existing_workout_endpoint_includes_ranked_exercises(self):
        plan = predict_workout_plan(WorkoutPlanRequest(
            userId=13, age=30, gender="Female", heightCm=175, weightKg=70,
            activityLevel="Moderate", fitnessGoal="General Fitness",
            dietaryPreference="Vegetarian",
        ))
        self.assertGreater(len(plan.rankedExercises), 0)
        self.assertGreater(plan.rankedExercises[0].durationMin, 0)
        self.assertIn("rule-generated", plan.academicDisclaimer)

    def test_unseen_gender_category_uses_baseline(self):
        profile, notice = build_model_profile(
            age=30, weight_kg=70, height_cm=175, activity="Moderate",
            goal="General Fitness", gender="Other", diet="Vegetarian",
        )
        self.assertIsNone(profile)
        self.assertIn("trained with Female/Male", notice)


if __name__ == "__main__":
    unittest.main()
