import requests
import json

# Test data - use realistic client data
test_data = {
    "age": 35,
    "annual_income": 1500000,
    "total_net_worth": 5000000,
    "investment_amount": 2000000,
    "debt_loan_amount": 500000,
    "asset_real_estate": 1000000,
    "asset_equity": 800000,
    "asset_alternatives": 200000,
    "asset_fixed_income": 500000,
    "education_level": "Post Graduate",
    "professional_qualification": "Chartered Accountant",
    "client_type": "Retail",
    "income_types": ["Salary", "Business Income"]
}

print("🔮 Testing ML Prediction...")
print("-" * 50)

try:
    response = requests.post(
        'http://localhost:8001/api/ml/predict',
        json=test_data,
        timeout=10
    )
    
    if response.status_code == 200:
        result = response.json()
        print("✅ Prediction successful!")
        print(f"\n📊 Prediction: {result.get('prediction')}")
        print(f"🎯 Confidence: {result.get('confidence', 0) * 100:.1f}%")
        
        if result.get('recommendation'):
            print(f"\n💡 Recommendation:")
            print(f"   {result.get('recommendation')}")
        
        if result.get('probabilities'):
            print(f"\n📈 Probability Distribution:")
            for key, value in result['probabilities'].items():
                print(f"   {key}: {(value * 100):.1f}%")
    else:
        print(f"❌ Error: {response.status_code}")
        print(response.text)
        
except requests.exceptions.ConnectionError:
    print("❌ Could not connect to ML server. Make sure it's running on port 8001")
except Exception as e:
    print(f"❌ Error: {e}")