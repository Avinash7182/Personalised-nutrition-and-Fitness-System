# AI-Driven Personalized Nutrition and Fitness System — O1 Full-Stack Starter

## Milestone
React + Spring Boot + MySQL + Python FastAPI + O1 Health Profile.

### Architecture
React → Spring Boot → MySQL
                  ↓
             Python FastAPI

## 1. MySQL
Create the database:

```sql
CREATE DATABASE capstone_db;
```

Default configuration expects:
- DB URL: jdbc:mysql://localhost:3306/capstone_db
- Username: root
- Password: root

Change these with environment variables if needed:
- DB_URL
- DB_USERNAME
- DB_PASSWORD
- AI_SERVICE_URL

## 2. AI Service
From `ai-service`:

Windows:
```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

Check:
`http://localhost:8000/health`

## 3. Spring Boot
From `backend`:

```bash
mvn spring-boot:run
```

Backend:
`http://localhost:8081`

Health profile endpoint:
`POST http://localhost:8081/api/health-profiles`

Get latest profile:
`GET http://localhost:8081/api/health-profiles/{userId}`

## 4. React
From `frontend`:

```bash
npm install
npm run dev
```

Open:
`http://localhost:5173`

## 5. Test flow
Fill the form and click "Create Health Profile". The frontend creates the profile, retrieves the saved record, and displays the persisted AI results.

Flow:
React form
→ Spring Boot `POST /api/health-profiles`
→ FastAPI `POST /predict/health-profile`
→ Spring Boot stores the input and structured AI result in MySQL
→ React `GET /api/health-profiles/{userId}`
→ React displays the saved profile.

### API example

Request:

```json
{
     "userId": 7,
     "age": 30,
     "gender": "Other",
     "heightCm": 175,
     "weightKg": 70,
     "activityLevel": "Moderate",
     "healthHistory": "No known limitations",
     "fitnessGoal": "Muscle Gain",
     "dietaryPreference": "Vegetarian"
}
```

The response includes the saved profile ID, BMI and category, normalized activity level, goal profile, dietary preference, and baseline nutrition, exercise, and health guidance.

```json
{
     "id": 1,
     "userId": 7,
     "bmi": 22.86,
     "bmiCategory": "Normal",
     "activityLevel": "Moderate",
     "fitnessGoal": "Muscle Gain",
     "goalProfile": "Muscle Gain",
     "dietaryPreference": "Vegetarian",
     "profileStatus": "Created"
}
```

Validation errors return HTTP 400 with a `message`. If the AI service is unavailable, the backend returns HTTP 502.

## Important
This is the first plumbing/baseline milestone. The current FastAPI profile logic is deterministic so the complete full-stack pipeline can be verified. The project should next replace/augment it with a trained ML model using an appropriate dataset and documented experiments.

## Trained ranker integration

The existing `ai-service` owns port 8000 and exposes the existing profile, nutrition-plan, and workout-plan endpoints. Spring Boot continues to call those endpoints; do not run the pipeline's standalone API as another service on the same port. The AI service loads model files and catalogs from `ai_personalized_training_pipeline` by default. Override the path with `AI_TRAINING_PIPELINE_DIR` if needed.

Install the AI service's updated requirements, including NumPy, pandas, joblib, and scikit-learn 1.9.1 to match the saved model pipelines. Energy and macro targets remain baseline formulas; model outputs rank catalog food and exercise candidates. Training targets are rule-generated labels, not expert-reviewed or clinical ground truth. Catalog nutrient values are approximate and serving bases need verification.

The profile does not collect structured allergies, exercise experience, or equipment preferences. Allergy filtering is not applied; exercise ranking uses beginner/no-equipment defaults. Profiles outside the observed training ranges (age 18–55, weight 48–85 kg, height 155–185 cm) receive baseline guidance without ranked candidates. Pescatarian profiles receive vegetarian-compatible catalog items because fish is not represented as a separate diet category.

The backend targets Java 25 in `backend/pom.xml`. Available checks: `python -m unittest discover -s ai-service/tests` inside the AI environment, `npm test` and `npm run build` from `frontend`, and `mvn test` from `backend`.
