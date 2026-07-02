from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from contextlib import asynccontextmanager
import pandas as pd
import numpy as np
import joblib
import os
from typing import Optional, List
import logging
from datetime import datetime
from sklearn.base import BaseEstimator, TransformerMixin

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============ CUSTOM TRANSFORMER CLASS ============
# This MUST be defined BEFORE loading the model
class FinancialFeatureEngineering(BaseEstimator, TransformerMixin):
    """
    Custom feature engineering transformer for financial data.
    This MUST match the class used when the model was trained.
    """
    def __init__(self, 
                 income_brackets=None,
                 education_mapping=None,
                 asset_ratios=True):
        self.income_brackets = income_brackets or [0, 500000, 1000000, 2000000, 5000000, float('inf')]
        self.education_mapping = education_mapping or {
            'High School': 1,
            'Graduate': 2,
            'Post Graduate': 3,
            'Professional': 4,
            'Doctorate': 5
        }
        self.asset_ratios = asset_ratios
    
    def fit(self, X, y=None):
        return self
    
    def transform(self, X):
        X = X.copy()
        if 'annual_income' in X.columns:
            income = X['annual_income'].replace(0, 1)
            if 'total_net_worth' in X.columns:
                X['net_worth_to_income'] = X['total_net_worth'] / income
            if 'investment_amount' in X.columns:
                X['investment_to_income'] = X['investment_amount'] / income
        if 'debt_loan_amount' in X.columns and 'annual_income' in X.columns:
            X['debt_to_income'] = X['debt_loan_amount'] / income
        return X

# ============ PATHS ============
BASE_DIR = os.path.dirname(__file__)
MODEL_DIR = os.path.join(BASE_DIR, 'ml_models')
MODEL_PATH = os.path.join(MODEL_DIR, 'best_model_v8.pkl')
ENCODER_PATH = os.path.join(MODEL_DIR, 'label_encoder_v8.pkl')

# Global variables
model = None
label_encoder = None
feature_names = None
class_names = None

# ============ LIFESPAN ============
@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, label_encoder, feature_names, class_names
    
    logger.info("🚀 Starting ML service...")
    
    try:
        if os.path.exists(MODEL_PATH):
            logger.info("🔄 Loading model...")
            model = joblib.load(MODEL_PATH)
            logger.info("✅ Model loaded successfully!")
            
            if hasattr(model, 'feature_names_in_'):
                feature_names = model.feature_names_in_.tolist()
                logger.info(f"📊 Features: {feature_names}")
            
            # Try to get class names
            if hasattr(model, 'classes_'):
                class_names = model.classes_.tolist()
                logger.info(f"📊 Classes: {class_names}")
            else:
                class_names = ['Conservative', 'Moderate', 'Aggressive', 'Growth', 'Income']
                logger.info(f"📊 Using default class names: {class_names}")
        else:
            logger.error(f"❌ Model file not found: {MODEL_PATH}")
            model = None
    except Exception as e:
        logger.error(f"❌ Error loading model: {str(e)}")
        model = None
    
    try:
        if os.path.exists(ENCODER_PATH):
            logger.info("🔄 Loading encoder...")
            label_encoder = joblib.load(ENCODER_PATH)
            logger.info("✅ Encoder loaded successfully!")
    except Exception as e:
        logger.error(f"❌ Error loading encoder: {str(e)}")
        label_encoder = None
    
    if model is None:
        logger.warning("⚠️ Model is NOT loaded - predictions will not work")
    else:
        logger.info("✅ ML service ready!")
    
    yield
    logger.info("🛑 Shutting down ML service...")

# ============ APP ============
app = FastAPI(title="PlanPoseidon ML API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============ PYDANTIC MODELS ============
class PredictionRequest(BaseModel):
    age: int
    annual_income: float
    total_net_worth: float
    investment_amount: float
    debt_loan_amount: Optional[float] = 0
    asset_real_estate: Optional[float] = 0
    asset_equity: Optional[float] = 0
    asset_alternatives: Optional[float] = 0
    asset_fixed_income: Optional[float] = 0
    education_level: str
    professional_qualification: Optional[str] = None
    client_type: str
    income_types: Optional[List[str]] = []

# ============ HELPER FUNCTIONS ============
def preprocess_input(data: dict):
    """Convert input data to model-compatible format"""
    try:
        input_dict = {
            'age': data['age'],
            'annual_income': data['annual_income'],
            'total_net_worth': data['total_net_worth'],
            'investment_amount': data['investment_amount'],
            'debt_loan_amount': data.get('debt_loan_amount', 0),
            'asset_real_estate': data.get('asset_real_estate', 0),
            'asset_equity': data.get('asset_equity', 0),
            'asset_alternatives': data.get('asset_alternatives', 0),
            'asset_fixed_income': data.get('asset_fixed_income', 0),
            'education_level': data['education_level'],
            'professional_qualification': data.get('professional_qualification', ''),
            'client_type': data['client_type'],
            'income_types': ', '.join(data.get('income_types', [])) if data.get('income_types') else ''
        }
        
        df = pd.DataFrame([input_dict])
        
        # Apply label encoding if available
        if label_encoder is not None:
            categorical_features = ['education_level', 'professional_qualification', 'client_type', 'income_types']
            for col in categorical_features:
                if col in df.columns:
                    try:
                        df[col] = label_encoder.transform(df[col].fillna('Unknown'))
                    except Exception as e:
                        logger.warning(f"Could not transform {col}: {e}")
                        df[col] = 0
        else:
            for col in ['education_level', 'professional_qualification', 'client_type', 'income_types']:
                if col in df.columns:
                    df[col] = 0
        
        df = df.fillna(0)
        logger.info(f"📊 Preprocessed input: {df.to_dict('records')[0]}")
        return df
        
    except Exception as e:
        logger.error(f"❌ Preprocessing error: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Preprocessing error: {str(e)}")

def generate_recommendation(prediction, data):
    """Generate personalized recommendation"""
    recommendations = {
        'Conservative': 'Based on your profile, we recommend a conservative investment approach with focus on fixed income and debt instruments. Consider allocating 60% to fixed income, 30% to equity, and 10% to alternatives.',
        'Moderate': 'Your profile suggests a balanced investment approach. Consider a 40% allocation to equity, 40% to fixed income, and 20% to alternative investments for optimal risk-adjusted returns.',
        'Aggressive': 'Your risk profile supports an aggressive investment strategy. Consider allocating 70% to equity, 15% to alternatives, and 15% to fixed income for maximum growth potential.',
        'Growth': 'Focus on growth-oriented investments. Consider 60% equity, 20% alternatives, and 20% fixed income to capture market upside while maintaining some stability.',
        'Income': 'Priority on generating regular income. Consider 50% fixed income, 30% dividend-paying equity, and 20% real estate investment trusts (REITs).'
    }
    
    pred_str = str(prediction) if prediction is not None else ''
    for key, rec in recommendations.items():
        if key.lower() in pred_str.lower():
            return rec
    
    return 'Consider diversifying your portfolio across asset classes. Consult with a financial advisor for personalized advice.'

# ============ ENDPOINTS ============
@app.get("/api/ml/health")
async def health_check():
    return {
        "status": "healthy" if model is not None else "unhealthy",
        "model_loaded": model is not None,
        "features": feature_names,
        "classes": class_names,
        "timestamp": datetime.now().isoformat()
    }

@app.post("/api/ml/predict")
async def predict(request: PredictionRequest):
    if model is None:
        return {
            "success": False,
            "message": "Model is not loaded. Please check server logs.",
            "timestamp": datetime.now().isoformat()
        }
    
    try:
        data = request.dict()
        processed_data = preprocess_input(data)
        
        logger.info(f"🔄 Making prediction...")
        
        # Get prediction
        prediction_result = model.predict(processed_data)
        logger.info(f"📊 Raw prediction: {prediction_result}")
        
        # Handle different prediction formats
        if prediction_result is None or len(prediction_result) == 0:
            return {
                "success": False,
                "message": "Model returned empty prediction",
                "timestamp": datetime.now().isoformat()
            }
        
        predicted_class = prediction_result[0]
        logger.info(f"📊 Predicted class: {predicted_class}")
        
        # Get class name
        if class_names and isinstance(predicted_class, (int, np.integer)):
            class_name = class_names[predicted_class] if predicted_class < len(class_names) else str(predicted_class)
        else:
            class_name = str(predicted_class)
        
        # Get probabilities
        try:
            prediction_proba = model.predict_proba(processed_data)
            logger.info(f"📊 Raw probabilities: {prediction_proba}")
            
            if prediction_proba is not None and len(prediction_proba) > 0:
                confidence = float(np.max(prediction_proba[0]))
                probabilities = {}
                for i, prob in enumerate(prediction_proba[0]):
                    class_label = class_names[i] if class_names and i < len(class_names) else f"Class_{i}"
                    probabilities[class_label] = float(prob)
            else:
                confidence = 0.5
                probabilities = {class_name: 1.0}
        except Exception as e:
            logger.warning(f"⚠️ Could not get probabilities: {e}")
            confidence = 0.5
            probabilities = {class_name: 1.0}
        
        # Generate recommendation
        recommendation = generate_recommendation(class_name, data)
        
        logger.info(f"✅ Prediction successful: {class_name} (confidence: {confidence:.2%})")
        
        return {
            "success": True,
            "prediction": class_name,
            "confidence": confidence,
            "probabilities": probabilities,
            "recommendation": recommendation,
            "message": "Prediction completed successfully",
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"❌ Prediction error: {str(e)}")
        return {
            "success": False,
            "prediction": None,
            "confidence": None,
            "probabilities": None,
            "recommendation": None,
            "message": f"Prediction error: {str(e)}",
            "timestamp": datetime.now().isoformat()
        }

@app.get("/")
async def root():
    return {
        "name": "PlanPoseidon ML API",
        "version": "1.0.0",
        "status": "running",
        "model_loaded": model is not None,
        "endpoints": {
            "health": "/api/ml/health",
            "predict": "/api/ml/predict (POST)"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)