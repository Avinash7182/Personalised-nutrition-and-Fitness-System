
import json
import pandas as pd
import joblib
from pathlib import Path
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

ROOT=Path(__file__).resolve().parents[1]
MODELS=ROOT/"models"; MODELS.mkdir(exist_ok=True)

def train(file, cats, nums, outname):
    df=pd.read_csv(ROOT/"data"/file)
    X=df[cats+nums]; y=df.target_score.astype(float)
    prep=ColumnTransformer([("cat",OneHotEncoder(handle_unknown="ignore"),cats),
                            ("num",StandardScaler(),nums)])
    pipe=Pipeline([("prep",prep),("rf",RandomForestRegressor(
        n_estimators=140,max_depth=14,min_samples_leaf=2,random_state=42,n_jobs=-1))])
    Xtr,Xte,ytr,yte=train_test_split(X,y,test_size=.2,random_state=42)
    pipe.fit(Xtr,ytr); pred=pipe.predict(Xte)
    joblib.dump(pipe,MODELS/outname)
    return {"mae_vs_weak_labels":round(mean_absolute_error(yte,pred),4),
            "rmse_vs_weak_labels":round(mean_squared_error(yte,pred)**.5,4),
            "r2_vs_weak_labels":round(r2_score(yte,pred),4),
            "test_rows":len(yte),
            "warning":"Metrics measure fit to synthetic rule-generated labels only."}

def main():
    ncat=["activity","goal","diet","sex","food_category","food_vegetarian","food_vegan",
          "food_gluten_free","food_contains_nuts","food_contains_dairy","food_meal_type"]
    nnum=["age","weight_kg","height_cm","bmi","food_calories","food_protein_g",
          "food_carbs_g","food_fat_g","food_fiber_g"]
    fcat=["activity","goal","sex","ex_category","ex_level","experience",
          "ex_equipment","ex_impact","ex_muscle_group","has_equipment"]
    fnum=["age","weight_kg","height_cm","bmi","ex_minutes","ex_calories_burn_est"]
    result={"nutrition":train("nutrition_training.csv",ncat,nnum,"nutrition_ranker.joblib"),
            "fitness":train("fitness_training.csv",fcat,fnum,"fitness_ranker.joblib")}
    (MODELS/"metrics.json").write_text(json.dumps(result,indent=2))
    print(json.dumps(result,indent=2))
    print("Do not present these metrics as clinical accuracy or real-world effectiveness.")

if __name__ == "__main__": main()
