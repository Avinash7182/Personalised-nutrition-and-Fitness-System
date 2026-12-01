import os
from functools import lru_cache
from pathlib import Path

import joblib
import pandas as pd

DEFAULT_ROOT = Path(__file__).resolve().parents[1]
ROOT = Path(os.getenv("AI_TRAINING_PIPELINE_DIR", str(DEFAULT_ROOT))).expanduser().resolve()
foods = pd.read_csv(ROOT / "data" / "foods.csv")
exercises = pd.read_csv(ROOT / "data" / "exercises.csv")

for column in ["vegetarian", "vegan", "gluten_free", "contains_nuts", "contains_dairy"]:
    foods[column] = foods[column].astype(str).str.strip().str.lower().map({"true": True, "false": False})


@lru_cache(maxsize=1)
def _load_models():
    """Load saved rankers once per service process, not once per request."""
    return (
        joblib.load(ROOT / "models" / "nutrition_ranker.joblib"),
        joblib.load(ROOT / "models" / "fitness_ranker.joblib"),
    )


def bmi(weight, height):
    return round(weight / ((height / 100) ** 2), 1)


def recommend(profile):
    nutrition_model, fitness_model = _load_models()
    body_mass_index = bmi(profile["weight_kg"], profile["height_cm"])

    candidates = foods.copy()
    if profile["diet"] == "vegetarian":
        candidates = candidates[candidates.vegetarian]
    elif profile["diet"] == "vegan":
        candidates = candidates[candidates.vegan]
    if profile.get("allergy_nuts", False):
        candidates = candidates[~candidates.contains_nuts]
    if profile.get("allergy_dairy", False):
        candidates = candidates[~candidates.contains_dairy]
    if profile.get("gluten_free", False):
        candidates = candidates[candidates.gluten_free]
    if candidates.empty:
        raise ValueError("No catalog foods match the requested filters.")

    nutrition_features = pd.DataFrame({
        "age": profile["age"], "weight_kg": profile["weight_kg"],
        "height_cm": profile["height_cm"], "bmi": body_mass_index,
        "activity": profile["activity"], "goal": profile["goal"],
        "diet": profile["diet"], "sex": profile["sex"],
        "food_category": candidates.category, "food_calories": candidates.calories,
        "food_protein_g": candidates.protein_g, "food_carbs_g": candidates.carbs_g,
        "food_fat_g": candidates.fat_g, "food_fiber_g": candidates.fiber_g,
        "food_vegetarian": candidates.vegetarian, "food_vegan": candidates.vegan,
        "food_gluten_free": candidates.gluten_free,
        "food_contains_nuts": candidates.contains_nuts,
        "food_contains_dairy": candidates.contains_dairy,
        "food_meal_type": candidates.meal_type,
    })
    candidates["score"] = nutrition_model.predict(nutrition_features)
    candidates = candidates.sort_values("score", ascending=False).head(5)

    movements = exercises.copy()
    equipment = profile.get("equipment", "none")
    if equipment in ["none", "mat"]:
        movements = movements[movements.equipment.isin(["none", "mat"])]
    if movements.empty:
        raise ValueError("No catalog exercises match the requested equipment.")

    fitness_features = pd.DataFrame({
        "age": profile["age"], "weight_kg": profile["weight_kg"],
        "height_cm": profile["height_cm"], "bmi": body_mass_index,
        "activity": profile["activity"], "goal": profile["goal"],
        "sex": profile["sex"], "ex_category": movements.category,
        "ex_level": movements.level, "ex_minutes": movements.minutes,
        "ex_calories_burn_est": movements.calories_burn_est,
        "ex_equipment": movements.equipment, "ex_impact": movements.impact,
        "ex_muscle_group": movements.muscle_group,
        "experience": profile.get("experience", "beginner"),
        "has_equipment": equipment not in ["none", "mat"],
    })
    movements["score"] = fitness_model.predict(fitness_features)
    movements = movements.sort_values("score", ascending=False).head(5)

    ranked_foods = []
    for rank, row in enumerate(candidates.to_dict("records"), start=1):
        ranked_foods.append({
            "rank": rank, "name": row["name"], "mealType": str(row["meal_type"]).title(),
            "category": str(row["category"]).title(), "calories": int(row["calories"]),
            "proteinG": float(row["protein_g"]), "carbsG": float(row["carbs_g"]),
            "fatG": float(row["fat_g"]), "fiberG": float(row["fiber_g"]),
        })

    ranked_exercises = []
    for rank, row in enumerate(movements.to_dict("records"), start=1):
        ranked_exercises.append({
            "rank": rank, "name": row["name"], "category": str(row["category"]).title(),
            "level": str(row["level"]).title(), "durationMin": int(row["minutes"]),
            "equipment": row["equipment"], "impact": row["impact"],
            "muscleGroup": row["muscle_group"],
        })
    return {"bmi": body_mass_index, "ranked_foods": ranked_foods,
            "ranked_exercises": ranked_exercises}
