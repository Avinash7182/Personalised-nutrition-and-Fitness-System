import logging
from typing import List, Optional
from fastapi import FastAPI
from pydantic import BaseModel, Field

# Setup structured logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("ai-service")

app = FastAPI(
    title="Capstone AI Service",
    version="0.2.0",
    description="AI-Driven Personalized Nutrition and Fitness Baseline Heuristic Service"
)

# ==============================================================================
# 1. Existing Health Profile Schemas & Logic (Maintained for Backward Compatibility)
# ==============================================================================

class HealthProfileRequest(BaseModel):
    userId: int = Field(gt=0)
    age: int = Field(ge=13, le=100)
    gender: str = Field(min_length=1, max_length=30)
    heightCm: float = Field(gt=100, le=250)
    weightKg: float = Field(gt=25, le=300)
    activityLevel: str = Field(min_length=1, max_length=40)
    healthHistory: Optional[str] = Field(default=None, max_length=2000)
    fitnessGoal: str = Field(min_length=1, max_length=80)
    dietaryPreference: str = Field(min_length=1, max_length=80)

class HealthProfileResponse(BaseModel):
    bmi: float
    bmiCategory: str
    activityCategory: str
    goalProfile: str
    nutritionGuidance: str
    exerciseGuidance: str
    healthConsiderations: str
    profileStatus: str

def calculate_bmi(weight_kg: float, height_cm: float) -> float:
    height_m = height_cm / 100.0
    return round(weight_kg / (height_m * height_m), 2)

def bmi_category(bmi: float) -> str:
    if bmi < 18.5:
        return "Underweight"
    if bmi < 25:
        return "Normal"
    if bmi < 30:
        return "Overweight"
    return "Obesity range"

def normalize_activity(activity: str) -> str:
    value = activity.strip().lower()
    mapping = {
        "sedentary": "Sedentary",
        "low": "Low",
        "light": "Low",
        "moderate": "Moderate",
        "medium": "Moderate",
        "high": "High",
        "very high": "Very High",
        "very_high": "Very High",
    }
    return mapping.get(value, activity.strip().title())

def goal_profile(goal: str) -> str:
    value = goal.strip().lower()
    if "loss" in value or "reduce" in value:
        return "Weight Management"
    if "muscle" in value or "gain" in value:
        return "Muscle Gain"
    if "fitness" in value:
        return "General Fitness"
    return goal.strip().title()

def nutrition_guidance(category: str, preference: str) -> str:
    preference_text = preference.strip().title()
    if category in {"Underweight", "Normal"}:
        focus = "balanced meals with adequate protein, fiber, and hydration"
    else:
        focus = "nutrient-dense meals with portion awareness, protein, fiber, and hydration"
    return f"{preference_text} plan focused on {focus}."

def exercise_guidance(activity: str, goal: str) -> str:
    if "muscle" in goal.strip().lower() or "gain" in goal.strip().lower():
        focus = "progressive resistance training with recovery days"
    elif "loss" in goal.strip().lower() or "reduce" in goal.strip().lower():
        focus = "regular moderate cardio combined with strength training"
    else:
        focus = "a mix of aerobic activity, strength training, and mobility work"
    return f"For {activity.lower()} activity, start with {focus}."

def health_considerations(history: Optional[str], age: int) -> str:
    if history and history.strip():
        return "Review the supplied health history with a qualified professional before changing exercise or nutrition plans."
    return f"Use gradual progression appropriate for age {age}; consult a qualified professional for personal medical guidance."

# ==============================================================================
# 2. Nutrition Plan Schemas & Logic (Mifflin-St Jeor & Macro Distribution)
# ==============================================================================

class NutritionPlanRequest(BaseModel):
    userId: int = Field(gt=0)
    age: int = Field(ge=13, le=100)
    gender: str = Field(min_length=1, max_length=30)
    heightCm: float = Field(gt=100, le=250)
    weightKg: float = Field(gt=25, le=300)
    activityLevel: str = Field(min_length=1, max_length=40)
    fitnessGoal: str = Field(min_length=1, max_length=80)
    dietaryPreference: str = Field(min_length=1, max_length=80)

class MealItem(BaseModel):
    name: str
    mealType: str  # Breakfast, Lunch, Snack, Dinner
    calories: int
    proteinG: float
    carbsG: float
    fatG: float
    description: str
    ingredients: List[str]

class RankedFoodRecommendation(BaseModel):
    rank: int
    name: str
    mealType: str
    category: str
    calories: int
    proteinG: float
    carbsG: float
    fatG: float
    fiberG: float

class RankedExerciseRecommendation(BaseModel):
    rank: int
    name: str
    category: str
    level: str
    durationMin: int
    equipment: str
    impact: str
    muscleGroup: str

class NutritionPlanResponse(BaseModel):
    userId: int
    bmr: float
    tdee: float
    dailyCalorieTarget: int
    proteinG: float
    carbsG: float
    fatG: float
    goalAdjustmentKcal: int
    dietaryPreference: str
    meals: List[MealItem]
    engineType: str = "Baseline Heuristic Engine (Mifflin-St Jeor + Macro Partitioning)"
    academicDisclaimer: str = "Daily energy targets use baseline formulas; ranked food candidates use prototype models trained on rule-generated labels."
    rankedFoods: List[RankedFoodRecommendation] = Field(default_factory=list)
    modelNotice: Optional[str] = None

def calculate_bmr(gender: str, weight_kg: float, height_cm: float, age: int) -> float:
    # Mifflin-St Jeor Equation
    base = (10.0 * weight_kg) + (6.25 * height_cm) - (5.0 * age)
    g = gender.strip().lower()
    if g == "male":
        return round(base + 5, 1)
    elif g == "female":
        return round(base - 161, 1)
    else:
        return round(base - 78, 1)

def get_activity_multiplier(activity: str) -> float:
    act = activity.strip().lower()
    if "sedentary" in act:
        return 1.2
    if "low" in act or "light" in act:
        return 1.375
    if "moderate" in act or "medium" in act:
        return 1.55
    if "very" in act:
        return 1.9
    if "high" in act:
        return 1.725
    return 1.4

def generate_sample_meals(preference: str, target_cals: int, target_protein: float) -> List[MealItem]:
    pref = preference.strip().lower()
    is_vegan = "vegan" in pref
    is_veg = ("vegetarian" in pref or "veg" in pref) and "non" not in pref and not is_vegan

    b_cals = int(round(target_cals * 0.25))
    l_cals = int(round(target_cals * 0.35))
    s_cals = int(round(target_cals * 0.15))
    d_cals = target_cals - (b_cals + l_cals + s_cals)

    if is_vegan:
        return [
            MealItem(
                name="Tofu & Spinach Scramble with Whole Grain Toast",
                mealType="Breakfast",
                calories=b_cals,
                proteinG=round(target_protein * 0.25, 1),
                carbsG=round(b_cals * 0.50 / 4, 1),
                fatG=round(b_cals * 0.25 / 9, 1),
                description="High-protein savory scramble paired with slow-digesting complex carbohydrates.",
                ingredients=["Firm Tofu", "Baby Spinach", "Nutritional Yeast", "Whole Grain Bread", "Avocado"]
            ),
            MealItem(
                name="Quinoa, Chickpea & Roasted Vegetable Power Bowl",
                mealType="Lunch",
                calories=l_cals,
                proteinG=round(target_protein * 0.35, 1),
                carbsG=round(l_cals * 0.52 / 4, 1),
                fatG=round(l_cals * 0.23 / 9, 1),
                description="Nutrient-dense warm grain bowl drizzled with lemon-tahini dressing.",
                ingredients=["Quinoa", "Chickpeas", "Roasted Sweet Potato", "Broccoli", "Tahini", "Pumpkin Seeds"]
            ),
            MealItem(
                name="Plant Protein Smoothie with Chia & Berries",
                mealType="Snack",
                calories=s_cals,
                proteinG=round(target_protein * 0.15, 1),
                carbsG=round(s_cals * 0.55 / 4, 1),
                fatG=round(s_cals * 0.20 / 9, 1),
                description="Antioxidant-rich shake for continuous amino acid delivery.",
                ingredients=["Pea Protein", "Almond Milk", "Blueberries", "Chia Seeds", "Banana"]
            ),
            MealItem(
                name="Lentil Curry (Dal) with Steamed Brown Rice & Kale",
                mealType="Dinner",
                calories=d_cals,
                proteinG=round(target_protein * 0.25, 1),
                carbsG=round(d_cals * 0.55 / 4, 1),
                fatG=round(d_cals * 0.20 / 9, 1),
                description="Warm, restorative dinner loaded with dietary fiber, polyphenols, and complete plant proteins.",
                ingredients=["Red Lentils", "Brown Rice", "Steamed Kale", "Turmeric & Ginger", "Olive Oil"]
            )
        ]
    elif is_veg:
        return [
            MealItem(
                name="Greek Yogurt Parfait with Rolled Oats & Crushed Walnuts",
                mealType="Breakfast",
                calories=b_cals,
                proteinG=round(target_protein * 0.30, 1),
                carbsG=round(b_cals * 0.45 / 4, 1),
                fatG=round(b_cals * 0.25 / 9, 1),
                description="Probiotic-packed breakfast providing sustained morning glucose stability.",
                ingredients=["Low-fat Greek Yogurt", "Rolled Oats", "Wild Berries", "Walnuts", "Honey drizzle"]
            ),
            MealItem(
                name="Grilled Paneer / Halloumi Quinoa Salad",
                mealType="Lunch",
                calories=l_cals,
                proteinG=round(target_protein * 0.35, 1),
                carbsG=round(l_cals * 0.45 / 4, 1),
                fatG=round(l_cals * 0.30 / 9, 1),
                description="Balanced vegetarian lunch bowl rich in calcium and branched-chain amino acids.",
                ingredients=["Grilled Paneer", "Quinoa", "Cucumbers", "Cherry Tomatoes", "Kalamata Olives", "EVOO"]
            ),
            MealItem(
                name="Cottage Cheese with Sliced Apple & Cinnamon",
                mealType="Snack",
                calories=s_cals,
                proteinG=round(target_protein * 0.15, 1),
                carbsG=round(s_cals * 0.55 / 4, 1),
                fatG=round(s_cals * 0.15 / 9, 1),
                description="Slow-digesting casein snack perfect for midday satiety.",
                ingredients=["Low-fat Cottage Cheese", "Fresh Apple", "Cinnamon", "Flaxseed"]
            ),
            MealItem(
                name="Black Bean & Edamame Stew with Roasted Asparagus",
                mealType="Dinner",
                calories=d_cals,
                proteinG=round(target_protein * 0.20, 1),
                carbsG=round(d_cals * 0.50 / 4, 1),
                fatG=round(d_cals * 0.25 / 9, 1),
                description="Clean, restorative evening meal with high micronutrient bioavailability.",
                ingredients=["Black Beans", "Shelled Edamame", "Crushed Tomatoes", "Asparagus Spears", "Avocado Oil"]
            )
        ]
    else:
        # Non-Vegetarian / General
        return [
            MealItem(
                name="Poached Eggs & Smoked Salmon on Sourdough",
                mealType="Breakfast",
                calories=b_cals,
                proteinG=round(target_protein * 0.30, 1),
                carbsG=round(b_cals * 0.40 / 4, 1),
                fatG=round(b_cals * 0.30 / 9, 1),
                description="Omega-3 fortified breakfast promoting cognitive vitality and muscle protein synthesis.",
                ingredients=["Free-range Eggs", "Wild Salmon", "Artisan Sourdough", "Arugula", "Avocado Slice"]
            ),
            MealItem(
                name="Herb-Grilled Chicken Breast with Brown Rice & Steamed Broccoli",
                mealType="Lunch",
                calories=l_cals,
                proteinG=round(target_protein * 0.40, 1),
                carbsG=round(l_cals * 0.45 / 4, 1),
                fatG=round(l_cals * 0.20 / 9, 1),
                description="Clean lean protein classic with complex carbohydrate glycogen replenishment.",
                ingredients=["Chicken Breast (200g)", "Long-grain Brown Rice", "Steamed Broccoli", "Cold-pressed Olive Oil"]
            ),
            MealItem(
                name="Whey Protein Isolate Shake with Blueberries & Almonds",
                mealType="Snack",
                calories=s_cals,
                proteinG=round(target_protein * 0.15, 1),
                carbsG=round(s_cals * 0.45 / 4, 1),
                fatG=round(s_cals * 0.25 / 9, 1),
                description="Rapidly absorbed post-workout protein delivery with antioxidant support.",
                ingredients=["Whey Isolate", "Almond Milk", "Blueberries", "Raw Almonds"]
            ),
            MealItem(
                name="Baked Atlantic Salmon with Sweet Potato & Roasted Asparagus",
                mealType="Dinner",
                calories=d_cals,
                proteinG=round(target_protein * 0.25, 1),
                carbsG=round(d_cals * 0.45 / 4, 1),
                fatG=round(d_cals * 0.25 / 9, 1),
                description="Healthy polyunsaturated fats and potassium-rich carbohydrates for recovery and deep sleep.",
                ingredients=["Atlantic Salmon", "Roasted Sweet Potato", "Asparagus", "Lemon Herb Dressing"]
            )
        ]

# ==============================================================================
# 3. Fitness & Workout Plan Schemas & Logic (ACSM Framework)
# ==============================================================================

class WorkoutPlanRequest(BaseModel):
    userId: int = Field(gt=0)
    fitnessGoal: str = Field(min_length=1, max_length=80)
    activityLevel: str = Field(min_length=1, max_length=40)
    age: int = Field(ge=13, le=100)
    healthHistory: Optional[str] = Field(default=None, max_length=2000)
    gender: str = Field(default="Other", min_length=1, max_length=30)
    heightCm: float = Field(default=170, gt=100, le=250)
    weightKg: float = Field(default=70, gt=25, le=300)
    dietaryPreference: str = Field(default="Vegetarian", min_length=1, max_length=80)

class ExerciseItem(BaseModel):
    name: str
    category: str  # Strength, Cardio, Mobility, Recovery
    sets: int
    reps: str
    durationMin: int
    difficulty: str  # Beginner, Intermediate, Advanced
    targetMuscle: str
    instructions: str

class WorkoutPlanResponse(BaseModel):
    userId: int
    fitnessGoal: str
    weeklyGoalSummary: str
    targetDaysPerWeek: int
    recommendedRoutines: List[ExerciseItem]
    recoveryNotes: str
    engineType: str = "Baseline Heuristic Engine (ACSM Exercise Prescription Framework)"
    academicDisclaimer: str = "Baseline guidance is retained; ranked exercises are prototype catalog suggestions, not an individualized prescription."
    rankedExercises: List[RankedExerciseRecommendation] = Field(default_factory=list)
    modelNotice: Optional[str] = None

def generate_workout_routines(goal: str, activity: str, age: int, history: Optional[str]) -> List[ExerciseItem]:
    g = goal.strip().lower()
    act = activity.strip().lower()
    is_beginner = "sedentary" in act or "low" in act or age > 60

    difficulty = "Beginner" if is_beginner else ("Advanced" if "high" in act else "Intermediate")

    if "muscle" in g or "gain" in g:
        return [
            ExerciseItem(
                name="Barbell / Dumbbell Squats",
                category="Strength",
                sets=4 if not is_beginner else 3,
                reps="8-10 reps" if not is_beginner else "10-12 reps",
                durationMin=15,
                difficulty=difficulty,
                targetMuscle="Quadriceps, Glutes, Core",
                instructions="Initiate movement by hinging hips back, maintaining a neutral spine, and driving up through mid-foot."
            ),
            ExerciseItem(
                name="Dumbbell Incline Bench Press",
                category="Strength",
                sets=4 if not is_beginner else 3,
                reps="8-12 reps",
                durationMin=12,
                difficulty=difficulty,
                targetMuscle="Upper Pectorals, Anterior Deltoids, Triceps",
                instructions="Retract scapulae, lower dumbbells under control to chest line, and press upward without locking elbows violently."
            ),
            ExerciseItem(
                name="Bent-Over Barbell or Cable Row",
                category="Strength",
                sets=4 if not is_beginner else 3,
                reps="10-12 reps",
                durationMin=12,
                difficulty=difficulty,
                targetMuscle="Latissimus Dorsi, Rhomboids, Biceps",
                instructions="Hinge at 45 degrees, pull elbows towards hips squeezing the back musculature at peak contraction."
            ),
            ExerciseItem(
                name="Low-Intensity Steady-State (LISS) Walk / Cycle",
                category="Cardio",
                sets=1,
                reps="Continuous",
                durationMin=20,
                difficulty="Beginner",
                targetMuscle="Cardiovascular System",
                instructions="Maintain Zone 2 aerobic pacing (conversational breath) to accelerate metabolic waste clearance without blunting hypertrophy."
            ),
            ExerciseItem(
                name="Thoracic Spine & Hip Flexor Dynamic Flow",
                category="Mobility",
                sets=2,
                reps="10 per side",
                durationMin=8,
                difficulty="Beginner",
                targetMuscle="Spine, Psoas, Hamstrings",
                instructions="Flow between Cat-Cow and deep World's Greatest Stretch to safeguard joint capsule mobility."
            ),
            ExerciseItem(
                name="Contrast Shower or Guided Diaphragmatic Breathwork",
                category="Recovery",
                sets=1,
                reps="10 minutes",
                durationMin=10,
                difficulty="Beginner",
                targetMuscle="Central Nervous System",
                instructions="4-second inhalation, 7-second hold, 8-second slow exhalation to stimulate parasympathetic recovery tone."
            )
        ]
    elif "loss" in g or "reduce" in g:
        return [
            ExerciseItem(
                name="Kettlebell Goblet Squat into Overhead Press",
                category="Strength",
                sets=4,
                reps="12-15 reps",
                durationMin=14,
                difficulty=difficulty,
                targetMuscle="Full Body (Legs, Shoulders, Core)",
                instructions="Compound multi-joint movement designed to maximize caloric expenditure while preserving lean skeletal muscle."
            ),
            ExerciseItem(
                name="High-Intensity Interval Training (HIIT) Rowing / Assault Bike",
                category="Cardio",
                sets=6,
                reps="30s sprint / 60s cruise",
                durationMin=18,
                difficulty=difficulty,
                targetMuscle="Cardiovascular System & VO2 Max",
                instructions="Alternate maximal aerobic effort with controlled active recovery."
            ),
            ExerciseItem(
                name="Renegade Plank Rows & Mountain Climbers",
                category="Strength",
                sets=3,
                reps="12 per side",
                durationMin=10,
                difficulty=difficulty,
                targetMuscle="Transverse Abdominis, Obliques, Shoulders",
                instructions="Keep hips square to the floor to prevent rotational torque during the plank row."
            ),
            ExerciseItem(
                name="Incline Treadmill Walk (Zone 2 Conditioning)",
                category="Cardio",
                sets=1,
                reps="Continuous",
                durationMin=25,
                difficulty="Beginner",
                targetMuscle="Cardiovascular System & Posterior Chain",
                instructions="Set incline to 10-12%, speed at 4.5-5.0 km/h. Keep hands off the handrails."
            ),
            ExerciseItem(
                name="Pigeon Pose & Hamstring Decompression",
                category="Mobility",
                sets=2,
                reps="60s hold per side",
                durationMin=8,
                difficulty="Beginner",
                targetMuscle="Piriformis, Gluteus Medius, Hamstrings",
                instructions="Ease gently into the hip capsule; do not force knee rotation."
            ),
            ExerciseItem(
                name="Active Foam Rolling & Hydration Protocol",
                category="Recovery",
                sets=1,
                reps="Full Body",
                durationMin=10,
                difficulty="Beginner",
                targetMuscle="Myofascial Tissue",
                instructions="Slowly roll quadriceps, IT bands, and calves spending 20-30 seconds on sensitive trigger points."
            )
        ]
    else:
        # General Fitness / Functional Health
        return [
            ExerciseItem(
                name="Romanian Deadlift with Dumbbells",
                category="Strength",
                sets=3,
                reps="10-12 reps",
                durationMin=12,
                difficulty=difficulty,
                targetMuscle="Hamstrings, Gluteals, Spinal Erectors",
                instructions="Hinge at hips keeping soft knees, feeling deep stretch across hamstrings before driving hips through."
            ),
            ExerciseItem(
                name="Push-Up Progression (Floor or Elevated)",
                category="Strength",
                sets=3,
                reps="10-15 reps",
                durationMin=10,
                difficulty=difficulty,
                targetMuscle="Chest, Triceps, Anterior Deltoids, Core",
                instructions="Maintain rigid core plank position from head to heels; lower until chest touches 2 inches above ground."
            ),
            ExerciseItem(
                name="Moderate Pace Aerobic Jogging / Swimming",
                category="Cardio",
                sets=1,
                reps="Continuous",
                durationMin=30,
                difficulty="Beginner",
                targetMuscle="Cardiovascular Endurance",
                instructions="Sustain rhythmic aerobic exertion keeping heart rate at 60-70% of maximum predicted heart rate."
            ),
            ExerciseItem(
                name="Full Body Yoga Sun Salutation Series",
                category="Mobility",
                sets=5,
                reps="Flow cycles",
                durationMin=12,
                difficulty="Beginner",
                targetMuscle="Spine, Calves, Shoulders, Core",
                instructions="Synchronize breath with movement: inhale extension, exhale flexion."
            ),
            ExerciseItem(
                name="Restorative Walk in Nature & Sleep Hygiene Routine",
                category="Recovery",
                sets=1,
                reps="Evening",
                durationMin=15,
                difficulty="Beginner",
                targetMuscle="Autonomic Nervous System",
                instructions="Target 7-9 hours of restful sleep; limit blue light exposure 60 minutes prior to bedtime."
            )
        ]

# ==============================================================================
# 4. API Endpoints
# ==============================================================================

@app.get("/health")
def health():
    """Health-check endpoint for system connectivity diagnostics."""
    return {
        "status": "AI service is running",
        "version": "0.2.0",
        "engine": "Baseline Heuristic Optimization Engine"
    }

@app.post("/predict/health-profile", response_model=HealthProfileResponse)
def predict_profile(request: HealthProfileRequest):
    """
    Baseline health profile prediction endpoint.
    Calculates BMI, categories, and rule-based lifestyle guidance.
    """
    logger.info(f"Generating health profile for userId: {request.userId}")
    bmi = calculate_bmi(request.weightKg, request.heightCm)
    category = bmi_category(bmi)
    activity = normalize_activity(request.activityLevel)
    return HealthProfileResponse(
        bmi=bmi,
        bmiCategory=category,
        activityCategory=activity,
        goalProfile=goal_profile(request.fitnessGoal),
        nutritionGuidance=nutrition_guidance(category, request.dietaryPreference),
        exerciseGuidance=exercise_guidance(activity, request.fitnessGoal),
        healthConsiderations=health_considerations(request.healthHistory, request.age),
        profileStatus="Created"
    )

@app.post("/predict/nutrition-plan", response_model=NutritionPlanResponse)
def predict_nutrition_plan(request: NutritionPlanRequest):
    """
    Computes baseline daily caloric target (Mifflin-St Jeor) and macronutrient
    distribution, with tailored meal plans matching user dietary preference.
    """
    logger.info(f"Generating nutrition plan for userId: {request.userId}, goal: {request.fitnessGoal}")
    bmr = calculate_bmr(request.gender, request.weightKg, request.heightCm, request.age)
    multiplier = get_activity_multiplier(request.activityLevel)
    tdee = round(bmr * multiplier, 1)

    # Goal adjustment
    goal_lower = request.fitnessGoal.strip().lower()
    if "loss" in goal_lower or "reduce" in goal_lower:
        adjustment = -500
        daily_cals = max(1200, int(round(tdee + adjustment)))
        protein_per_kg = 1.8
    elif "muscle" in goal_lower or "gain" in goal_lower:
        adjustment = 350
        daily_cals = int(round(tdee + adjustment))
        protein_per_kg = 2.0
    else:
        adjustment = 0
        daily_cals = int(round(tdee))
        protein_per_kg = 1.5

    protein_g = round(request.weightKg * protein_per_kg, 1)
    # Fat ~25% of calories
    fat_cals = daily_cals * 0.25
    fat_g = round(fat_cals / 9.0, 1)
    # Remainder is carbs
    protein_cals = protein_g * 4.0
    carbs_cals = max(0, daily_cals - protein_cals - fat_cals)
    carbs_g = round(carbs_cals / 4.0, 1)

    meals = generate_sample_meals(request.dietaryPreference, daily_cals, protein_g)
    from ml_recommendations import rank_profile
    ranked_foods, _, model_notice = rank_profile(
        age=request.age, weight_kg=request.weightKg, height_cm=request.heightCm,
        activity=request.activityLevel, goal=request.fitnessGoal,
        gender=request.gender, diet=request.dietaryPreference,
    )

    return NutritionPlanResponse(
        userId=request.userId,
        bmr=bmr,
        tdee=tdee,
        dailyCalorieTarget=daily_cals,
        proteinG=protein_g,
        carbsG=carbs_g,
        fatG=fat_g,
        goalAdjustmentKcal=adjustment,
        dietaryPreference=request.dietaryPreference,
        meals=meals,
        engineType=("Baseline energy formula + ML-ranked catalog suggestions" if ranked_foods else "Baseline formula (ML ranking unavailable)"),
        academicDisclaimer="Daily energy and macro targets use existing baseline formulas. Food rank order fits rule-generated labels only; catalog values and serving bases need review. This is not clinical accuracy or medical advice.",
        rankedFoods=ranked_foods,
        modelNotice=model_notice,
    )

@app.post("/predict/workout-plan", response_model=WorkoutPlanResponse)
def predict_workout_plan(request: WorkoutPlanRequest):
    """
    Generates baseline structured exercise prescriptions across Strength, Cardio,
    Mobility, and Recovery according to the ACSM guidelines.
    """
    logger.info(f"Generating workout plan for userId: {request.userId}, goal: {request.fitnessGoal}")
    routines = generate_workout_routines(
        request.fitnessGoal,
        request.activityLevel,
        request.age,
        request.healthHistory
    )
    from ml_recommendations import rank_profile
    _, ranked_exercises, model_notice = rank_profile(
        age=request.age, weight_kg=request.weightKg, height_cm=request.heightCm,
        activity=request.activityLevel, goal=request.fitnessGoal,
        gender=request.gender, diet=request.dietaryPreference,
    )

    act_lower = request.activityLevel.strip().lower()
    target_days = 3 if ("sedentary" in act_lower or "low" in act_lower) else (5 if "high" in act_lower else 4)

    summary = (
        f"{target_days}-day structured weekly split tailored for {request.fitnessGoal} "
        f"at {request.activityLevel.lower()} conditioning baseline."
    )

    recovery = (
        "Ensure at least 48 hours recovery between intensive strength sessions targeting the same "
        "muscle group. Hydrate adequately (30-40ml per kg bodyweight daily) and monitor sleep quality."
    )

    if request.healthHistory and request.healthHistory.strip():
        recovery += " [Precaution: Medical history noted; modify exercise range of motion as needed.]"

    return WorkoutPlanResponse(
        userId=request.userId,
        fitnessGoal=request.fitnessGoal,
        weeklyGoalSummary=summary,
        targetDaysPerWeek=target_days,
        recommendedRoutines=routines,
        recoveryNotes=recovery,
        engineType=("Baseline weekly guidance + ML-ranked exercise catalog" if ranked_exercises else "Baseline exercise guidance (ML ranking unavailable)"),
        academicDisclaimer="Exercise rankings fit rule-generated labels only. The source catalog has no sets/repetitions; profile experience and equipment are not collected. Suggestions are not individualized exercise prescriptions.",
        rankedExercises=ranked_exercises,
        modelNotice=model_notice,
    )
