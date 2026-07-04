import joblib
import pandas as pd
import numpy as np
import os
from sklearn.base import BaseEstimator, TransformerMixin

# ============ CUSTOM TRANSFORMER CLASS ============
# This MUST match the class used when training the model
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
        """Apply feature engineering transformations"""
        X = X.copy()
        
        # Create income bracket feature
        if 'annual_income' in X.columns:
            income = X['annual_income'].replace(0, 1)  # Avoid division by zero
            if 'total_net_worth' in X.columns:
                X['net_worth_to_income'] = X['total_net_worth'] / income
            if 'investment_amount' in X.columns:
                X['investment_to_income'] = X['investment_amount'] / income
        
        # Create debt-to-income ratio
        if 'debt_loan_amount' in X.columns and 'annual_income' in X.columns:
            X['debt_to_income'] = X['debt_loan_amount'] / income
        
        return X

# ============ MAIN DEBUG ============
print("🔍 Debugging Model...")
print("-" * 50)

# Load the model
MODEL_PATH = os.path.join('ml_models', 'best_model_v8.pkl')
ENCODER_PATH = os.path.join('ml_models', 'label_encoder_v8.pkl')

try:
    model = joblib.load(MODEL_PATH)
    print(f"✅ Model loaded successfully!")
    print(f"   Type: {type(model)}")
    print(f"   Has predict: {hasattr(model, 'predict')}")
    print(f"   Has predict_proba: {hasattr(model, 'predict_proba')}")
    
    # Check if it's a pipeline
    if hasattr(model, 'named_steps'):
        print(f"   Pipeline steps: {list(model.named_steps.keys())}")
        for step_name, step in model.named_steps.items():
            print(f"     - {step_name}: {type(step).__name__}")
    
    # Get feature names
    if hasattr(model, 'feature_names_in_'):
        feature_names = model.feature_names_in_.tolist()
        print(f"   Feature names: {feature_names}")
    
    # Get classes
    if hasattr(model, 'classes_'):
        classes = model.classes_.tolist()
        print(f"   Classes: {classes}")
    
except Exception as e:
    print(f"❌ Error loading model: {e}")
    exit()

# Load the encoder
try:
    encoder = joblib.load(ENCODER_PATH)
    print(f"✅ Encoder loaded successfully!")
    print(f"   Type: {type(encoder)}")
    if hasattr(encoder, 'classes_'):
        print(f"   Encoder classes: {encoder.classes_.tolist()}")
except Exception as e:
    print(f"❌ Error loading encoder: {e}")
    encoder = None

print("-" * 50)

# Create test data with the EXACT feature names the model expects
test_data_dict = {
    'age': 35,
    'annual_income': 1500000,
    'total_net_worth': 5000000,
    'investment_amount': 2000000,
    'debt_loan_amount': 500000,
    'asset_real_estate': 1000000,
    'asset_equity': 800000,
    'asset_alternatives': 200000,
    'asset_fixed_income': 500000,
    'education_level': 'Post Graduate',
    'professional_qualification': 'Chartered Accountant',
    'client_type': 'Retail',
    'income_types': 'Salary, Business Income'
}

# If we have feature names from the model, use them to create the DataFrame
if hasattr(model, 'feature_names_in_'):
    # Create DataFrame with all features the model expects
    test_df = pd.DataFrame([test_data_dict])
    # Reorder columns to match model's feature order
    test_df = test_df[model.feature_names_in_]
else:
    # Use default order
    test_df = pd.DataFrame([test_data_dict])

print("📊 Test Data Shape:", test_df.shape)
print("📊 Test Data Columns:", test_df.columns.tolist())
print("📊 Test Data:")
print(test_df)
print("-" * 50)

# Try to predict
try:
    print("🔄 Attempting prediction...")
    prediction = model.predict(test_df)
    print(f"✅ Prediction successful!")
    print(f"   Raw prediction: {prediction}")
    print(f"   Type: {type(prediction)}")
    print(f"   Shape: {prediction.shape if hasattr(prediction, 'shape') else 'N/A'}")
    
    if prediction is not None and len(prediction) > 0:
        pred_value = prediction[0]
        print(f"   Prediction value: {pred_value}")
        print(f"   Prediction type: {type(pred_value)}")
        
        # Try to map to class name
        if hasattr(model, 'classes_'):
            classes = model.classes_.tolist()
            if isinstance(pred_value, (int, np.integer)) and pred_value < len(classes):
                print(f"   Class name: {classes[pred_value]}")
            else:
                print(f"   Class name (direct): {pred_value}")
    
except Exception as e:
    print(f"❌ Prediction error: {e}")

print("-" * 50)

# Try to get probabilities
try:
    print("🔄 Attempting probability prediction...")
    proba = model.predict_proba(test_df)
    print(f"✅ Probability prediction successful!")
    print(f"   Raw probabilities: {proba}")
    print(f"   Type: {type(proba)}")
    print(f"   Shape: {proba.shape if hasattr(proba, 'shape') else 'N/A'}")
    
    if proba is not None and len(proba) > 0:
        max_prob = np.max(proba[0])
        max_idx = np.argmax(proba[0])
        print(f"   Max probability: {max_prob:.2%}")
        print(f"   Predicted class index: {max_idx}")
        
        if hasattr(model, 'classes_'):
            classes = model.classes_.tolist()
            print(f"   Predicted class: {classes[max_idx]}")
        
        # Show all probabilities
        print(f"   All probabilities:")
        for i, prob in enumerate(proba[0]):
            class_name = classes[i] if hasattr(model, 'classes_') and i < len(classes) else f"Class_{i}"
            print(f"     {class_name}: {prob:.2%}")
    
except Exception as e:
    print(f"❌ Probability error: {e}")

print("-" * 50)
print("🔍 Debug complete!")