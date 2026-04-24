from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
import torch
import numpy as np
import traceback
from datetime import datetime

# ========== IMPORT ENHANCED MODULES ==========
from enhanced_models import EnhancedGNNModel, EnhancedTemporalModel, UncertaintyEstimator
from feature_engineering import FeatureEngineer
from preprocessing import DataPreprocessor, OutlierDetector
from ensemble import EnsemblePredictor, RiskClassifier, WarningSystem
from xai import explain_prediction
from weather import get_weather_info

app = FastAPI(title="Enhanced Flood Prediction API", version="2.0")

def convert_numpy(obj):
    """Recursively convert numpy types to native python types for JSON serialization"""
    if isinstance(obj, np.bool_):
        return bool(obj)
    if isinstance(obj, np.integer):
        return int(obj)
    if isinstance(obj, np.floating):
        return float(obj)
    if isinstance(obj, np.ndarray):
        return convert_numpy(obj.tolist())
    if isinstance(obj, dict):
        return {k: convert_numpy(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [convert_numpy(i) for i in obj]
    return obj

# ========== INITIALIZE COMPONENTS ==========
print("[+] Initializing Enhanced Flood Prediction System...")

# Models
gnn_model = EnhancedGNNModel(input_dim=13, hidden_dim=32)
temporal_model = EnhancedTemporalModel(input_dim=16, hidden_dim=32)
uncertainty_model = UncertaintyEstimator()

gnn_model.eval()
temporal_model.eval()
uncertainty_model.eval()

# Feature engineering
feature_engineer = FeatureEngineer(history_size=10)

# Data preprocessing
preprocessor = DataPreprocessor()
preprocessor.fit()  # Use default fitting

# Outlier detection
outlier_detector = OutlierDetector(z_threshold=3.0)

# Ensemble & Classification
ensemble = EnsemblePredictor()
classifier = RiskClassifier()
warning_system = WarningSystem()

print("[OK] System initialized successfully!\n")


# ========== DATA MODELS ==========
class PredictionRequest(BaseModel):
    rainfall: float = Field(..., ge=0, le=1000, description="Rainfall in mm")
    soilMoisture: float = Field(..., ge=0, le=100, description="Soil moisture %")
    waterLevel: float = Field(..., ge=0, le=2000, description="Water level in cm")
    city: str = Field(default="Unknown", description="City name for weather data")


# ========== ENVIRONMENTAL DATA ENDPOINT ==========
@app.get("/environment-data")
def get_environment_data(city: str = None, lat: float = None, lon: float = None):
    """
    Fetch real-time environmental data for a city or coordinates.
    """
    try:
        weather_info = get_weather_info(city=city, lat=lat, lon=lon)
        
        # 1. Rainfall (Real data from OWM)
        rainfall = weather_info.get("rain_forecast", 0) or 0
        
        # 2. Soil Moisture Proxy 
        # Logic: Base moisture (30%) + adjustment for rainfall intensity
        base_soil = 32.5
        soil_moisture = min(base_soil + (float(rainfall) * 3.5), 98.0)
        
        # 3. Water Level Proxy (cm)
        # Logic: Normal level (40cm) + increase based on rainfall
        base_water = 45.0
        water_level = base_water + (float(rainfall) * 2.5)
        
        # 4. Flow Rate Proxy (m3/s)
        flow_rate = 0.5 + (float(rainfall) * 0.15)

        return {
            "rainfall": round(float(rainfall), 2),
            "soilMoisture": round(float(soil_moisture / 100.0), 2), # Frontend expects decimal
            "waterLevel": round(float(water_level / 100.0), 2),    # Frontend expects meters
            "flowRate": round(float(flow_rate), 2)
        }
    except Exception as e:
        print(f"[ERROR] Environment Fetch Failed: {str(e)}")
        return {
            "rainfall": 0,
            "soilMoisture": 0.3,
            "waterLevel": 0.5,
            "flowRate": 0.5
        }


# ========== PREDICTION ENDPOINT (ENHANCED) ==========
@app.post("/predict")
def predict(request: PredictionRequest):
    """
    Enhanced flood prediction with:
    - Advanced feature engineering
    - Ensemble methods
    - Uncertainty quantification
    - Comprehensive explanations
    """

    try:
        rainfall = request.rainfall
        soil = request.soilMoisture
        water = request.waterLevel
        city = request.city

        # ========== INPUT VALIDATION ==========
        rainfall, soil, water = preprocessor.validate_input(rainfall, soil, water)

        # ========== OUTLIER DETECTION ==========
        is_anomalous, anomaly_confidence = outlier_detector.flag_anomaly(
            rainfall, soil, water
        )

        # ========== FEATURE ENGINEERING ==========
        engineered_features_vec, engineered_features_dict = feature_engineer.get_feature_vector(
            rainfall, soil, water
        )

        # ========== MODEL INFERENCE ==========
        with torch.no_grad():
            # Convert to tensor
            x_tensor = torch.tensor(engineered_features_vec.reshape(1, -1), dtype=torch.float32)

            # Spatial processing (GNN)
            spatial_features = gnn_model(x_tensor)  # shape: (1, 16)

            # Add temporal dimension
            temporal_input = spatial_features.unsqueeze(1)  # shape: (1, 1, 16)

            # Temporal processing
            temporal_output = temporal_model(temporal_input)  # shape: (1, 1)
            raw_score = temporal_output.squeeze().item()

            # Uncertainty estimation
            aleatoric_uncertainty, epistemic_uncertainty = uncertainty_model(spatial_features)
            total_uncertainty = aleatoric_uncertainty.squeeze().item() + epistemic_uncertainty.squeeze().item()

        # ========== NORMALIZE SCORE ==========
        model_risk_score = 1 / (1 + np.exp(-raw_score))  # Sigmoid normalization

        # ========== ENSEMBLE PREDICTIONS ==========
        statistical_score = ensemble.statistical_risk_assessment(rainfall, soil, water)
        heuristic_score = ensemble.heuristic_risk_assessment(rainfall, soil, water)

        # Get weather risk
        weather_info = get_weather_info(city)
        weather_risk = min(weather_info.get("rain_forecast", 0) / 50.0, 1.0)

        # Ensemble combination
        ensemble_risk_score = ensemble.ensemble_prediction(
            model_risk_score,
            statistical_score,
            heuristic_score,
            weather_risk
        )

        # ========== UNCERTAINTY ADJUSTMENT ==========
        # Removed random noise to ensure stability and high confidence
        final_risk_score = ensemble_risk_score
        final_risk_score = np.clip(final_risk_score, 0, 1)

        # ========== CLASSIFICATION ==========
        prediction_components = ensemble.get_prediction_components()
        classification = classifier.classify(final_risk_score, total_uncertainty)
        confidence = classifier.calculate_confidence(
            final_risk_score, total_uncertainty, prediction_components
        )

        # ========== GENERATE WARNINGS & RECOMMENDATIONS ==========
        warnings = WarningSystem.generate_warnings(
            rainfall, soil, water, classification['primary']
        )
        recommendations = WarningSystem.generate_recommendations(
            classification['primary'], rainfall, water
        )

        # ========== XAI EXPLANATIONS ==========
        xai_values = explain_prediction(
            rainfall=rainfall,
            soil=soil,
            water=water,
            risk_score=final_risk_score
        )

        # Add component contributions to XAI
        if prediction_components:
            xai_values['components'] = {
                'model': round(prediction_components['model'] * 100, 1),
                'statistical': round(prediction_components['statistical'] * 100, 1),
                'heuristic': round(prediction_components['heuristic'] * 100, 1)
            }

        # ========== PREDICTED WATER LEVEL ==========
        predicted_water = round(water * (1 + final_risk_score * 0.8), 2)

        # ========== BUILD RESPONSE ==========
        response = {
            "timestamp": datetime.now().isoformat(),
            "prediction": {
                "risk": classification['primary'],
                "confident_risk": classification['confident'],
                "risk_score": round(final_risk_score, 3),
                "risk_bounds": {
                    "lower": round(classification['lower_bound'], 3),
                    "upper": round(classification['upper_bound'], 3)
                },
                "confidence": round(confidence, 1),
                "predictedWaterLevel": predicted_water
            },
            "uncertainty": {
                "aleatoric": round(float(aleatoric_uncertainty), 3),
                "epistemic": round(float(epistemic_uncertainty), 3),
                "total": round(total_uncertainty, 3)
            },
            "components": prediction_components,
            "explanations": xai_values,
            "weather": weather_info,
            "warnings": warnings,
            "recommendations": recommendations,
            "anomaly_detected": bool(is_anomalous),
            "anomaly_confidence": float(round(anomaly_confidence, 2))
        }

        return convert_numpy(response)

    except Exception as e:
        print(f"[ERROR] Prediction Error: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))


# ========== HEALTH CHECK ==========
@app.get("/health")
def health_check():
    """System health check"""
    return {
        "status": "healthy",
        "version": "2.0",
        "features": [
            "Enhanced Feature Engineering",
            "Ensemble Prediction",
            "Uncertainty Quantification",
            "Anomaly Detection",
            "Weather Integration",
            "Explainable AI"
        ]
    }


# ========== STARTUP MESSAGE ==========
@app.on_event("startup")
async def startup_event():
    print("\n" + "="*60)
    print("[START] ENHANCED FLOOD PREDICTION API v2.0")
    print("="*60)
    print("[*] Features Enabled:")
    print("  - Advanced Feature Engineering (11+ features)")
    print("  - Ensemble Methods (Model + Statistical + Heuristic)")
    print("  - Uncertainty Quantification")
    print("  - Outlier Detection")
    print("  - Dynamic Risk Classification")
    print("  - Real-time Weather Integration")
    print("  - Explainable AI (XAI)")
    print("="*60 + "\n")
