from fastapi import FastAPI
import joblib
import numpy as np
from schemas import LoanInput
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 🔥 Load Random Forest model
model = joblib.load("model/random_forest_loan_model.pkl")

# ✅ Feature names (MUST match training order)
feature_names = [
    "no_of_dependents",
    "education",
    "self_employed",
    "income_annum",
    "loan_amount",
    "loan_term",
    "cibil_score",
    "residential_assets_value",
    "commercial_assets_value",
    "luxury_assets_value",
    "bank_asset_value"
]

# ✅ Home route
@app.get("/")
def home():
    return {"message": "Loan Prediction API is running"}

# 🔮 Prediction route
@app.post("/predict")
def predict(data: LoanInput):

    # 📥 Convert input to array
    input_data = np.array([[
        data.no_of_dependents,
        data.education,
        data.self_employed,
        data.income_annum,
        data.loan_amount,
        data.loan_term,
        data.cibil_score,
        data.residential_assets_value,
        data.commercial_assets_value,
        data.luxury_assets_value,
        data.bank_asset_value
    ]])

    # 🤖 Prediction
    prediction = model.predict(input_data)[0]
    result = "Approved" if prediction == 1 else "Rejected"

    # 🧠 Explainable AI (Random Forest)
    importance = model.feature_importances_

    # Combine feature + importance
    feature_impact = list(zip(feature_names, importance))

    # Sort by importance (highest first)
    feature_impact = sorted(feature_impact, key=lambda x: x[1], reverse=True)

    # Top 3 important features
    top_features = feature_impact[:3]

    # Convert to human explanation
    explanations = []

    for feature, value in top_features:
        if feature == "cibil_score":
            explanations.append("High CIBIL score increases approval chances")
        elif feature == "income_annum":
            explanations.append("Higher income improves loan approval")
        elif feature == "loan_amount":
            explanations.append("Higher loan amount reduces approval chances")
        else:
            explanations.append(f"{feature} impacts the decision")

    # 📤 Final response
    return {
        "prediction": result,
        "explanation": explanations
    }