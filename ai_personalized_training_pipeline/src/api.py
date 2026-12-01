
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Literal
from src.recommend import recommend

app=FastAPI(title="Personalized Nutrition & Fitness AI",version="0.1.0")

class Profile(BaseModel):
    age:int=Field(ge=18,le=100)
    weight_kg:float=Field(gt=25,le=300)
    height_cm:float=Field(gt=100,le=230)
    activity:Literal["sedentary","light","moderate","high"]="moderate"
    goal:Literal["weight_gain","weight_loss","maintenance","fitness"]="maintenance"
    diet:Literal["vegetarian","vegan","omnivore"]="omnivore"
    sex:Literal["female","male"]="female"
    meal_type:Literal["breakfast","lunch","dinner","snack"]="lunch"
    experience:Literal["beginner","intermediate","advanced"]="beginner"
    equipment:Literal["none","mat","dumbbells","gym"]="none"
    allergy_nuts:bool=False
    allergy_dairy:bool=False
    gluten_free:bool=False

@app.get("/health")
def health():
    return {"status":"ok","service":"nutrition-fitness-ai"}

@app.post("/recommend")
def get_recommendations(profile:Profile):
    try: return recommend(profile.model_dump())
    except ValueError as exc: raise HTTPException(status_code=422,detail=str(exc))
