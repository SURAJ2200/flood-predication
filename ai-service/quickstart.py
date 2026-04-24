"""
Quick start guide for the enhanced flood prediction system
"""

import sys
from pathlib import Path

# Add current directory to path
sys.path.insert(0, str(Path(__file__).parent))

print("\n" + "="*70)
print("🚀 ENHANCED FLOOD PREDICTION SYSTEM - QUICK START")
print("="*70)

print("""
╔════════════════════════════════════════════════════════════════════╗
║                    INSTALLATION INSTRUCTIONS                       ║
╚════════════════════════════════════════════════════════════════════╝

STEP 1: Install Dependencies
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
$ pip install -r requirements.txt

If you encounter issues, install individually:
$ pip install fastapi==0.104.1
$ pip install uvicorn==0.24.0
$ pip install torch==2.1.1
$ pip install numpy==1.24.3
$ pip install scikit-learn==1.3.2
$ pip install scipy==1.11.4
$ pip install requests==2.31.0
$ pip install python-dotenv==1.0.0
$ pip install pydantic==2.5.0


STEP 2: Setup Environment
━━━━━━━━━━━━━━━━━━━━━━━━━
Create a `.env` file in the ai-service directory:

    OPENWEATHER_KEY=your_api_key_here

Get a free API key from: https://openweathermap.org/api


STEP 3: Run the Service
━━━━━━━━━━━━━━━━━━━━━
Option A - Using uvicorn:
$ uvicorn app:app --reload --port 8000

Option B - Direct python:
$ python app.py

Option C - Using the batch file:
$ run_ai.bat


╔════════════════════════════════════════════════════════════════════╗
║                       TESTING THE API                              ║
╚════════════════════════════════════════════════════════════════════╝

Health Check
━━━━━━━━━━━
$ curl http://localhost:8000/health

Interactive Docs
━━━━━━━━━━━━━━━
Visit: http://localhost:8000/docs


Make a Prediction
━━━━━━━━━━━━━━━━
$ curl -X POST http://localhost:8000/predict \\
  -H "Content-Type: application/json" \\
  -d '{
    "rainfall": 45,
    "soilMoisture": 75,
    "waterLevel": 85,
    "city": "Mumbai"
  }'


╔════════════════════════════════════════════════════════════════════╗
║                    NEW FEATURES & IMPROVEMENTS                     ║
╚════════════════════════════════════════════════════════════════════╝

📊 Feature Engineering
   • 11+ engineered features (vs 3 raw inputs)
   • Rate of change detection
   • Saturation ratios
   • Trend analysis
   • Emergency indicators

🤖 Ensemble Methods
   • 3 prediction engines working together
   • Neural Network (50%)
   • Statistical methods (25%)
   • Expert heuristics (20%)
   • Weather signals (5%)

📈 Uncertainty Quantification
   • Aleatoric uncertainty (data noise)
   • Epistemic uncertainty (model doubt)
   • Confidence bounds on predictions
   • Uncertainty scores for each prediction

🎯 Better Risk Classification
   • Calibrated thresholds
   • Adaptive based on uncertainty
   • Confidence percentages (0-100%)
   • Lower and upper prediction bounds

⚠️ Dynamic Warnings
   • Specific alerts for dangerous conditions
   • Actionable recommendations
   • Real-time alerts

🔍 Explainable AI
   • Factor contributions breakdown
   • Primary drivers identified
   • Risk narratives
   • Detailed interpretations


╔════════════════════════════════════════════════════════════════════╗
║                         RESPONSE STRUCTURE                         ║
╚════════════════════════════════════════════════════════════════════╝

{
  "timestamp": "2024-01-15T10:30:45",
  "prediction": {
    "risk": "High|Moderate|Low",
    "confident_risk": "High|Moderate|Low",
    "risk_score": 0.0-1.0,
    "risk_bounds": {
      "lower": 0.0-1.0,
      "upper": 0.0-1.0
    },
    "confidence": 50-100,
    "predictedWaterLevel": number
  },
  "uncertainty": {
    "aleatoric": number,
    "epistemic": number,
    "total": number
  },
  "components": {
    "model": number,
    "statistical": number,
    "heuristic": number,
    "weather": number,
    "ensemble": number
  },
  "explanations": {
    "contributions": { ... },
    "primary_drivers": [ ... ],
    "narrative": "string",
    "detailed_factors": [ ... ]
  },
  "weather": {
    "summary": "string",
    "temp": number,
    "rain_forecast": number
  },
  "warnings": [ ... ],
  "recommendations": [ ... ],
  "anomaly_detected": boolean,
  "anomaly_confidence": number
}


╔════════════════════════════════════════════════════════════════════╗
║                       DEMO & TESTING                               ║
╚════════════════════════════════════════════════════════════════════╝

Run the feature demo:
$ python demo.py

This will showcase:
  ✓ Advanced feature engineering
  ✓ Ensemble predictions
  ✓ Uncertainty quantification
  ✓ Risk classification
  ✓ Warnings & recommendations
  ✓ Explainable AI
  ✓ Data preprocessing


╔════════════════════════════════════════════════════════════════════╗
║                       FILE STRUCTURE                               ║
╚════════════════════════════════════════════════════════════════════╝

ai-service/
├── app.py                      # Main FastAPI app (⭐ IMPROVED)
├── feature_engineering.py      # NEW - Advanced features
├── enhanced_models.py          # NEW - Better neural networks
├── preprocessing.py            # NEW - Data validation
├── ensemble.py                 # NEW - Multi-method prediction
├── xai.py                      # IMPROVED - Better explanations
├── weather.py                  # Original - Weather API
├── model_utils.py              # NEW - Model persistence
├── demo.py                     # NEW - Feature showcase
├── requirements.txt            # UPDATED - All dependencies
├── ENHANCED_README.md          # NEW - Full documentation
└── quickstart.py               # This file


╔════════════════════════════════════════════════════════════════════╗
║                    TROUBLESHOOTING                                 ║
╚════════════════════════════════════════════════════════════════════╝

Problem: ModuleNotFoundError
Solution: pip install -r requirements.txt

Problem: Weather API errors
Solution: Check .env file has OPENWEATHER_KEY

Problem: Port 8000 already in use
Solution: uvicorn app:app --port 8001

Problem: CUDA/GPU errors with PyTorch
Solution: torch will use CPU automatically, or:
         $ pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu

Problem: Memory issues
Solution: Reduce hidden_dim in enhanced_models.py or history_size in feature_engineering.py


╔════════════════════════════════════════════════════════════════════╗
║                    CONFIGURATION OPTIONS                           ║
╚════════════════════════════════════════════════════════════════════╝

Adjust risk thresholds in ensemble.py:
    self.thresholds['high'] = 0.65  # Lower = more conservative

Adjust ensemble weights in ensemble.py:
    0.50 * model_score        # Increase for more trust in model
    0.25 * statistical_score  # Increase for stability
    0.20 * heuristic_score    # Increase for domain knowledge
    0.05 * weather_risk       # Increase for weather integration

Customize features in feature_engineering.py:
    Add new features in extract_features() method


╔════════════════════════════════════════════════════════════════════╗
║                      NEXT STEPS                                    ║
╚════════════════════════════════════════════════════════════════════╝

1. Install dependencies: pip install -r requirements.txt
2. Set up .env file with OpenWeather API key
3. Run demo: python demo.py
4. Start service: uvicorn app:app --reload
5. Test API: curl http://localhost:8000/health
6. Read ENHANCED_README.md for detailed documentation

For production:
   • Use gunicorn: gunicorn -w 4 -k uvicorn.workers.UvicornWorker app:app
   • Set up monitoring and logging
   • Consider model versioning and A/B testing
   • Train on real flood event data

═════════════════════════════════════════════════════════════════════════

✅ Your enhanced flood prediction system is ready!
🚀 Start predicting with confidence!

═════════════════════════════════════════════════════════════════════════
""")

print("For more information, see ENHANCED_README.md\n")
