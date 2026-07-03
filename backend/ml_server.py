from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, validator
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
class FinancialFeatureEngineering(BaseEstimator, TransformerMixin):
    def __init__(self):
        self.income_mapping = {
            '₹0-5L':     250_000,
            '₹5-10L':    750_000,
            '₹10-15L':  1_250_000,
            '₹15-20L':  1_750_000,
            '₹20-25L':  2_250_000,
            '₹25-30L':  2_750_000,
            '₹35-40L':  3_750_000,
            '₹50-55L':  5_250_000,
            '₹1-1.5Cr': 12_500_000,
            '₹3Cr+':    30_000_000,
        }
        self.debt_mapping = {
            'Not Applicable': 0,
            '₹2-4L':     300_000,
            '₹4-6L':     500_000,
            '₹6-8L':     700_000,
            '₹8-10L':    900_000,
            '₹10-12L':  1_100_000,
            '₹12-14L':  1_300_000,
            '₹14-16L':  1_500_000,
            '₹18-20L':  1_900_000,
            '₹20-25L':  2_250_000,
            '₹30-35L':  3_250_000,
        }
        self.networth_mapping = {
            '₹0-5L':       250_000,
            '₹10-15L':    1_250_000,
            '₹15-20L':    1_750_000,
            '₹25-30L':    2_750_000,
            '₹50-55L':    5_250_000,
            '₹1-1.5Cr':  12_500_000,
            '₹2-2.5Cr':  22_500_000,
            '₹3-3.5Cr':  32_500_000,
            '₹5-5.5Cr':  52_500_000,
            '₹8-8.5Cr':  82_500_000,
            '₹9-9.5Cr':  92_500_000,
            '₹20-20.5Cr':202_500_000,
            '₹25Cr+':   300_000_000,
        }
    
    def fit(self, X, y=None):
        return self
    
    def transform(self, X):
        X = X.copy()
        X['income_numeric'] = X['Annual Income Bucket'].map(self.income_mapping).fillna(0)
        X['debt_numeric'] = X['Debt Bucket'].map(self.debt_mapping).fillna(0)
        X['networth_numeric'] = X['Net Worth Bucket'].map(self.networth_mapping).fillna(0)
        X['debt_to_income_ratio'] = X['debt_numeric'] / (X['income_numeric'] + 1)
        X['networth_minus_debt'] = X['networth_numeric'] - X['debt_numeric']
        X['financial_stability_score'] = X['networth_numeric'] + X['income_numeric'] - X['debt_numeric']
        X['savings_rate'] = (X['income_numeric'] - X['debt_numeric']) / (X['income_numeric'] + 1)
        X['wealth_to_debt_ratio'] = X['networth_numeric'] / (X['debt_numeric'] + 1)
        X.drop(columns=['Annual Income Bucket', 'Debt Bucket', 'Net Worth Bucket'], inplace=True)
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
    active_income: float = 0
    passive_income: float = 0
    annual_income: float = 0
    total_net_worth: float
    investment_amount: float
    debt_loan_amount: Optional[float] = 0
    asset_real_estate: Optional[float] = 0
    asset_equity: Optional[float] = 0
    asset_alternatives: Optional[float] = 0
    asset_fixed_income: Optional[float] = 0
    education_level: str
    professional_qualification: Optional[str] = ""
    occupation: Optional[str] = ""
    client_type: str
    cash_flow_status: str = "neutral"
    income_types: Optional[List[str]] = []
    
    @validator('education_level', pre=True)
    def validate_education(cls, v):
        if v is None:
            return 'Graduate'
        if isinstance(v, (int, float)):
            edu_map = {
                0: 'Graduate',
                1: 'Post Graduate',
                2: 'Doctorate',
                3: 'Undergraduate',
                4: 'Secondary School',
                5: 'Primary School'
            }
            return edu_map.get(int(v), 'Graduate')
        return str(v)
    
    @validator('professional_qualification', pre=True)
    def validate_qualification(cls, v):
        if v is None:
            return 'None'
        if isinstance(v, (int, float)):
            return str(v)
        return str(v) if v else 'None'
    
    @validator('occupation', pre=True)
    def validate_occupation(cls, v):
        if v is None:
            return 'Professional'
        if isinstance(v, (int, float)):
            return str(v)
        return str(v) if v else 'Professional'

# ============ HELPER FUNCTIONS ============
def get_age_bucket(age):
    if age < 25:
        return "20-25"
    elif age < 30:
        return "25-30"
    elif age < 35:
        return "30-35"
    elif age < 40:
        return "35-40"
    elif age < 45:
        return "40-45"
    elif age < 50:
        return "45-50"
    elif age < 55:
        return "50-55"
    elif age < 60:
        return "55-60"
    else:
        return "60+"

def get_income_bucket(income):
    if income < 500000:
        return "₹0-5L"
    elif income < 1000000:
        return "₹5-10L"
    elif income < 1500000:
        return "₹10-15L"
    elif income < 2000000:
        return "₹15-20L"
    elif income < 2500000:
        return "₹20-25L"
    elif income < 3000000:
        return "₹25-30L"
    elif income < 3500000:
        return "₹35-40L"
    elif income < 5500000:
        return "₹50-55L"
    elif income < 15000000:
        return "₹1-1.5Cr"
    else:
        return "₹3Cr+"

def get_debt_bucket(debt):
    if debt < 200000:
        return "Not Applicable"
    elif debt < 400000:
        return "₹2-4L"
    elif debt < 600000:
        return "₹4-6L"
    elif debt < 800000:
        return "₹6-8L"
    elif debt < 1000000:
        return "₹8-10L"
    elif debt < 1200000:
        return "₹10-12L"
    elif debt < 1400000:
        return "₹12-14L"
    elif debt < 1600000:
        return "₹14-16L"
    elif debt < 2000000:
        return "₹18-20L"
    elif debt < 2500000:
        return "₹20-25L"
    else:
        return "₹30-35L"

def get_networth_bucket(networth):
    if networth < 500000:
        return "₹0-5L"
    elif networth < 1500000:
        return "₹10-15L"
    elif networth < 2000000:
        return "₹15-20L"
    elif networth < 3000000:
        return "₹25-30L"
    elif networth < 5500000:
        return "₹50-55L"
    elif networth < 15000000:
        return "₹1-1.5Cr"
    elif networth < 25000000:
        return "₹2-2.5Cr"
    elif networth < 35000000:
        return "₹3-3.5Cr"
    elif networth < 55000000:
        return "₹5-5.5Cr"
    elif networth < 85000000:
        return "₹8-8.5Cr"
    elif networth < 95000000:
        return "₹9-9.5Cr"
    elif networth < 205000000:
        return "₹20-20.5Cr"
    else:
        return "₹25Cr+"

def get_lifecycle_stage(age):
    if age < 25:
        return "Student"
    elif age < 30:
        return "Early Career"
    elif age < 45:
        return "Mid Career"
    elif age < 60:
        return "Established Professional"
    else:
        return "Retired"

def get_persona_category(age, income, networth, client_type, occupation):
    if networth > 100000000:
        return "HNI Businessman" if client_type == "Corporate" else "HNI Entrepreneur"
    elif networth > 25000000:
        return "VHNI Businessman" if client_type == "Corporate" else "VHNI Businesswoman"
    elif "engineer" in occupation.lower() or "software" in occupation.lower():
        return "Engineering Professional"
    elif "teacher" in occupation.lower() or "professor" in occupation.lower():
        return "Education Professional"
    elif "doctor" in occupation.lower() or "physician" in occupation.lower():
        return "Healthcare Professional"
    elif "consultant" in occupation.lower() or "manager" in occupation.lower():
        return "Corporate Professional"
    else:
        return "Professional" if age > 30 else "Young Professional"

def preprocess_input(data: dict):
    try:
        age = int(data.get('age', 30))
        active_income = float(data.get('active_income', 0))
        passive_income = float(data.get('passive_income', 0))
        annual_income = float(data.get('annual_income', active_income + passive_income))
        networth = float(data.get('total_net_worth', 0))
        debt = float(data.get('debt_loan_amount', 0))
        
        # Get string values safely
        education = data.get('education_level', 'Graduate')
        if not isinstance(education, str):
            education = str(education)
        
        qualification = data.get('professional_qualification', 'None')
        if not isinstance(qualification, str):
            qualification = str(qualification)
        
        occupation = data.get('occupation', 'Professional')
        if not isinstance(occupation, str):
            occupation = str(occupation)
        
        client_type = data.get('client_type', 'Retail')
        if not isinstance(client_type, str):
            client_type = str(client_type)
        
        cash_flow = data.get('cash_flow_status', 'neutral')
        if not isinstance(cash_flow, str):
            cash_flow = str(cash_flow)
        
        income_types = data.get('income_types', [])
        if isinstance(income_types, str):
            income_types = [income_types] if income_types else []
        elif not isinstance(income_types, list):
            income_types = []
        
        # Calculate asset values
        real_estate = float(data.get('asset_real_estate', 0))
        equity = float(data.get('asset_equity', 0))
        alternatives = float(data.get('asset_alternatives', 0))
        fixed_income = float(data.get('asset_fixed_income', 0))
        
        # Categorize assets
        positive_assets = real_estate + equity
        neutral_assets = fixed_income
        negative_assets = alternatives
        
        # Get buckets
        age_bucket = get_age_bucket(age)
        income_bucket = get_income_bucket(annual_income)
        debt_bucket = get_debt_bucket(debt)
        networth_bucket = get_networth_bucket(networth)
        lifecycle_stage = get_lifecycle_stage(age)
        persona_category = get_persona_category(
            age, annual_income, networth, 
            client_type,
            occupation
        )
        
        income_type_str = ', '.join(income_types) if income_types else 'Salary'
        
        feature_dict = {
            'Age Bucket': age_bucket,
            'Gender': 'Male',
            'City': 'Mumbai',
            'Education Level': education,
            'Professional Qualification': qualification,
            'Occupation': occupation,
            'Income Type': income_type_str,
            'Active Income (L)': active_income / 100000,
            'Passive Income (L)': passive_income / 100000,
            'Annual Income Bucket': income_bucket,
            'Debt Bucket': debt_bucket,
            'Positive Appreciating Assets (L)': positive_assets / 100000,
            'Neutral Assets (L)': neutral_assets / 100000,
            'Negatively Appreciating Assets (L)': negative_assets / 100000,
            'Net Worth Bucket': networth_bucket,
            'Risk Appetite': 'Moderate',
            'Persona Category': persona_category,
            'Cash Flow Status': cash_flow.capitalize(),
            'Lifecycle Stage': lifecycle_stage,
        }
        
        df = pd.DataFrame([feature_dict])
        logger.info(f"📊 Feature dict: {feature_dict}")
        return df
        
    except Exception as e:
        logger.error(f"❌ Preprocessing error: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Preprocessing error: {str(e)}")

def generate_recommendation(prediction, data):
    recommendations = {
        'Conservative': 'Based on your profile, we recommend a conservative investment approach with focus on fixed income and debt instruments. Consider allocating 60% to fixed income, 30% to equity, and 10% to alternatives.',
        'Moderately Conservative': 'A moderately conservative approach suits your profile. Consider 50% fixed income, 35% equity, and 15% alternatives for balanced growth with lower volatility.',
        'Moderate': 'Your profile suggests a balanced investment approach. Consider a 40% allocation to equity, 40% to fixed income, and 20% to alternative investments for optimal risk-adjusted returns.',
        'Moderately Aggressive': 'With your risk tolerance, consider 50% equity, 25% alternatives, and 25% fixed income to capture growth while maintaining some stability.',
        'Aggressive': 'Your risk profile supports an aggressive investment strategy. Consider allocating 70% to equity, 15% to alternatives, and 15% to fixed income for maximum growth potential.',
    }
    
    for key, rec in recommendations.items():
        if key.lower() in prediction.lower():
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

# In ml_server.py, add a debug endpoint
@app.get("/api/ml/debug")
async def debug_info():
    return {
        "model_loaded": model is not None,
        "model_path": MODEL_PATH,
        "model_exists": os.path.exists(MODEL_PATH),
        "encoder_loaded": label_encoder is not None,
        "encoder_path": ENCODER_PATH,
        "encoder_exists": os.path.exists(ENCODER_PATH),
        "feature_names": feature_names,
        "class_names": class_names,
        "python_version": str(os.sys.version),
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
        logger.info(f"📥 Received request data: {data}")
        
        processed_data = preprocess_input(data)
        logger.info(f"📊 Processed data shape: {processed_data.shape}")
        logger.info(f"📊 Processed data columns: {processed_data.columns.tolist()}")
        
        logger.info(f"🔄 Making prediction...")
        
        # Try to predict
        try:
            prediction_result = model.predict(processed_data)
            logger.info(f"📊 Raw prediction: {prediction_result}")
        except Exception as e:
            logger.error(f"❌ Model prediction failed: {str(e)}")
            return {
                "success": False,
                "message": f"Model prediction failed: {str(e)}",
                "timestamp": datetime.now().isoformat()
            }
        
        if prediction_result is None or len(prediction_result) == 0:
            return {
                "success": False,
                "message": "Model returned empty prediction",
                "timestamp": datetime.now().isoformat()
            }
        
        predicted_class = prediction_result[0]
        logger.info(f"📊 Predicted class index: {predicted_class}")
        
        # Get class name - handle different types
        try:
            if class_names and isinstance(predicted_class, (int, np.integer)):
                class_name = class_names[predicted_class] if predicted_class < len(class_names) else str(predicted_class)
            else:
                class_name = str(predicted_class)
            logger.info(f"📊 Class name: {class_name}")
        except Exception as e:
            logger.error(f"❌ Error getting class name: {str(e)}")
            class_name = str(predicted_class)
        
        # Get probabilities
        try:
            prediction_proba = model.predict_proba(processed_data)
            logger.info(f"📊 Probabilities: {prediction_proba}")
            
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
        logger.error(f"❌ Prediction error: {str(e)}", exc_info=True)
        return {
            "success": False,
            "prediction": None,
            "confidence": 0.0,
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