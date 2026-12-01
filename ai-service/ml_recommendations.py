"""Adapter from the existing health profile to the trained catalog rankers."""
import importlib.util
import logging
import os
from functools import lru_cache
from pathlib import Path

logger = logging.getLogger("ai-service.ml")
PROJECT_ROOT = Path(__file__).resolve().parents[1]
PIPELINE_ROOT = Path(os.getenv(
    "AI_TRAINING_PIPELINE_DIR", str(PROJECT_ROOT / "ai_personalized_training_pipeline")
)).expanduser().resolve()
MODEL_LIMITATION = (
    "Rank order fits rule-generated training labels, not expert-reviewed or clinical outcomes. "
    "Food nutrient values are approximate and serving bases are unverified. Structured allergies are not stored, "
    "so allergen filters are not applied. Health history is not a model feature. Exercise experience and equipment "
    "are not stored; ranking uses beginner/no-equipment defaults. Prototype suggestions are not medical advice "
    "or an individualized exercise prescription."
)


@lru_cache(maxsize=1)
def _load_recommender():
    source = PIPELINE_ROOT / "src" / "recommend.py"
    if not source.is_file():
        raise FileNotFoundError(f"Pipeline recommender is missing: {source}")
    spec = importlib.util.spec_from_file_location("capstone_training_recommender", source)
    if spec is None or spec.loader is None:
        raise ImportError("Could not load the pipeline recommender.")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.recommend


def build_model_profile(*, age, weight_kg, height_cm, activity, goal, gender, diet):
    """Map supported legacy profile values; skip model use outside training support."""
    age, weight_kg, height_cm = int(age), float(weight_kg), float(height_cm)
    gender_key = (gender or "").strip().lower()
    activity_key = (activity or "").strip().lower()
    goal_key = (goal or "").strip().lower()
    diet_key = (diet or "").strip().lower()
    notes = []

    if not 18 <= age <= 55 or not 48 <= weight_kg <= 85 or not 155 <= height_cm <= 185:
        return None, "Profile is outside the model training data ranges; existing baseline guidance is shown."
    if gender_key not in {"female", "male"}:
        return None, "The rankers were trained with Female/Male categories only; existing baseline guidance is shown."

    if "loss" in goal_key or "reduce" in goal_key:
        mapped_goal = "weight_loss"
    elif "muscle" in goal_key or "gain" in goal_key:
        mapped_goal = "weight_gain"
    elif "maint" in goal_key:
        mapped_goal = "maintenance"
    else:
        mapped_goal = "fitness"

    if "sedentary" in activity_key:
        mapped_activity = "sedentary"
    elif activity_key in {"low", "light"}:
        mapped_activity = "light"
    elif "very" in activity_key or "high" in activity_key:
        mapped_activity = "high"
        if "very" in activity_key:
            notes.append("Very High activity maps to the model's High category.")
    else:
        mapped_activity = "moderate"

    if "vegan" in diet_key:
        mapped_diet = "vegan"
    elif "pescatarian" in diet_key:
        mapped_diet = "vegetarian"
        notes.append("Pescatarian profiles receive vegetarian-compatible catalog options; fish is not represented.")
    elif "vegetarian" in diet_key or diet_key == "veg":
        mapped_diet = "vegetarian"
    else:
        mapped_diet = "omnivore"

    notes.append(MODEL_LIMITATION)
    return {
        "age": age, "weight_kg": weight_kg, "height_cm": height_cm,
        "activity": mapped_activity, "goal": mapped_goal, "diet": mapped_diet,
        "sex": gender_key, "meal_type": "lunch", "experience": "beginner",
        "equipment": "none", "allergy_nuts": False, "allergy_dairy": False,
        "gluten_free": False,
    }, " ".join(notes)


def rank_profile(**profile_fields):
    model_profile, notice = build_model_profile(**profile_fields)
    if model_profile is None:
        return [], [], notice
    try:
        ranked = _load_recommender()(model_profile)
    except Exception:
        logger.exception("Model inference unavailable; retaining the existing baseline plan.")
        return [], [], "Model ranking unavailable; existing baseline guidance is shown."
    foods = ranked.get("ranked_foods", [])
    exercises = ranked.get("ranked_exercises", [])
    if not foods or not exercises:
        return [], [], "No ranked candidates were returned; existing baseline guidance is shown."
    return foods, exercises, notice
