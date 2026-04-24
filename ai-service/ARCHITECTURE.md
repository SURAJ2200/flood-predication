# 🏗️ System Architecture Overview

## Complete Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      INPUT REQUEST                              │
│  rainfall, soilMoisture, waterLevel, city                       │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│        INPUT PREPROCESSING & VALIDATION                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 1. Valid Range Checking (min/max clipping)             │   │
│  │ 2. Outlier Detection (Z-score method)                   │   │
│  │ 3. Anomaly Flagging & Confidence Scoring               │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│         FEATURE ENGINEERING (11+ Features)                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Input Features (3):                                     │   │
│  │  • rainfall, soil_moisture, water_level                │   │
│  │                                                          │   │
│  │ Rate-of-Change Features:                               │   │
│  │  • rainfall_intensity, water_change_rate               │   │
│  │                                                          │   │
│  │ Saturation Features:                                   │   │
│  │  • soil_saturation, water_soil_interaction             │   │
│  │                                                          │   │
│  │ Trend Features:                                        │   │
│  │  • avg_water, water_deviation                          │   │
│  │                                                          │   │
│  │ Accumulation Features:                                 │   │
│  │  • cumulative_rainfall, avg_rainfall                   │   │
│  │                                                          │   │
│  │ Stress Indicators:                                     │   │
│  │  • system_stress (weighted combination)                │   │
│  │                                                          │   │
│  │ Emergency Flags:                                       │   │
│  │  • rapid_rise_flag, heavy_rain_flag, saturated_flag   │   │
│  │                                                          │   │
│  │ Output: 11-dimensional feature vector                  │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
           ┌─────────────────────────────────────┐
           │     PARALLEL PREDICTION ENGINES     │
           └──────────┬──────────┬──────────────┘
                      │          │
        ┌─────────────┘          └──────────────┐
        │                                       │
        ▼                                       ▼
   ┌──────────────────────────┐    ┌────────────────────────┐
   │   NEURAL NETWORK PATH    │    │  STATISTICAL PATH      │
   ├──────────────────────────┤    ├────────────────────────┤
   │ 11-dim feature vector    │    │ Domain Knowledge       │
   │        │                 │    │ Statistical Rules      │
   │        ▼                 │    │        │               │
   │ ┌─────────────────┐      │    │        ▼               │
   │ │ EnhancedGNNModel│      │    │ ┌──────────────────┐   │
   │ │ (Spatial encoder)       │    │ │ Statistical risk │   │
   │ │ - BatchNorm     │      │    │ │ assessment      │   │
   │ │ - Attention     │      │    │ │ (weighted avg)  │   │
   │ │ - MultiLayer    │      │    │ │                 │   │
   │ └─────────────────┘      │    │ └────────┬────────┘   │
   │        │                 │    │          │             │
   │        ▼                 │    │          ▼             │
   │ ┌─────────────────┐      │    │ Statistical Score     │
   │ │16-dim features  │      │    │ (0.0-1.0)            │
   │ │      │          │      │    │                      │
   │ │      ▼          │      │    └────────┬──────────────┘
   │ │ ┌────────────┐  │      │             │
   │ │ │Temporal    │  │      │             │
   │ │ │Model       │  │      │             │
   │ │ │- Bi-GRU    │  │      │             │
   │ │ │- Bi-LSTM   │  │      │             │
   │ │ │- Attention │  │      │             │
   │ │ └────────────┘  │      │             │
   │ │      │          │      │             │
   │ │      ▼          │      │             │
   │ │ Raw Risk Score  │      │             │
   │ │      │          │      │             │
   │ │      ▼          │      │             │
   │ │ Sigmoid(score)  │      │             │
   │ │      │          │      │             │
   │ └──────┬──────────┘      │             │
   │        │       Model     │             │
   │        │       Score     │             │
   │        │     (0.0-1.0)   │             │
   └────────┼──────────────────┘             │
            │                               │
            │                 ┌─────────────┘
            │                 │
            │                 ▼
            │            ┌──────────────────┐
            │            │  HEURISTIC PATH  │
            │            ├──────────────────┤
            │            │ Expert Rules     │
            │            │ Domain Knowledge │
            │            │      │           │
            │            │      ▼           │
            │            │ Heuristic Rules: │
            │            │ - If rain>100    │
            │            │ - If soil>90     │
            │            │ - Combined       │
            │            │   conditions     │
            │            │      │           │
            │            │      ▼           │
            │            │ Heuristic Score │
            │            │ (0.0-1.0)       │
            │            └────────┬─────────┘
            │                     │
            │                     │
            ├─────────────────────┼──────────────────┐
            │                     │                  │
            ▼                     ▼                  ▼
      Model Score         Statistical Score   Heuristic Score
      (0.0-1.0)          (0.0-1.0)            (0.0-1.0)
            │                    │                  │
            └────────┬───────────┴──────┬───────────┘
                     │                  │
                     ▼                  ▼
         ┌──────────────────────────────────────┐
         │  UNCERTAINTY ESTIMATION              │
         ├──────────────────────────────────────┤
         │ Given 16-dim spatial features:       │
         │                                      │
         │ • Aleatoric Uncertainty             │
         │   (data/measurement noise)          │
         │   → Use UncertaintyEstimator        │
         │                                      │
         │ • Epistemic Uncertainty             │
         │   (model doubt)                     │
         │   → Use UncertaintyEstimator        │
         │                                      │
         │ • Total Uncertainty                 │
         │   = aleatoric + epistemic           │
         │                                      │
         │ Output: uncertainty bounds          │
         └────────────┬────────────────────────┘
                      │
                      ▼
         ┌──────────────────────────────────────┐
         │  ENSEMBLE COMBINATION                │
         ├──────────────────────────────────────┤
         │ Weighted Voting:                     │
         │                                      │
         │ ensemble_score = (             │
         │   0.50 * model_score +         │
         │   0.25 * statistical_score +   │
         │   0.20 * heuristic_score +     │
         │   0.05 * weather_risk          │
         │ )                               │
         │                                 │
         │ Result: Robust prediction      │
         │ combining all sources           │
         └────────────┬───────────────────┘
                      │
                      ▼
         ┌──────────────────────────────────────┐
         │  RISK CLASSIFICATION                 │
         ├──────────────────────────────────────┤
         │ Calibrated Thresholds:              │
         │ • Low:      0.00 - 0.35             │
         │ • Moderate: 0.35 - 0.65             │
         │ • High:     0.65 - 1.00             │
         │                                     │
         │ Apply uncertainty bounds:           │
         │ • lower_bound = score - 2*unc       │
         │ • upper_bound = score + 2*unc       │
         │                                     │
         │ Classification:                    │
         │ • Primary (based on score)          │
         │ • Confident (considering unc)       │
         │                                     │
         │ Confidence Calculation:             │
         │ • Distance to threshold             │
         │ • Adjusted by uncertainty           │
         │ • 50-100% range                     │
         └────────────┬───────────────────────┘
                      │
                      ▼
       ┌──────────────────────────────────────┐
       │  EXPLAINABLE AI (XAI)                │
       ├──────────────────────────────────────┤
       │ Factor Contributions:                │
       │ • Rainfall contribution              │
       │ • Soil moisture contribution         │
       │ • Water level contribution           │
       │ • Interaction effects                │
       │                                      │
       │ Primary Drivers:                     │
       │ • Identify top 3-4 factors           │
       │                                      │
       │ Risk Narrative:                      │
       │ • Generate human-readable            │
       │   explanation                        │
       │                                      │
       │ Detailed Factors:                    │
       │ • List specific conditions           │
       │ • Include danger signals             │
       └────────────┬───────────────────────┘
                    │
                    ▼
      ┌──────────────────────────────────────┐
      │  DYNAMIC WARNINGS & ALERTS           │
      ├──────────────────────────────────────┤
      │ Check for danger conditions:         │
      │ • Extreme rainfall (>100mm)          │
      │ • Saturated soil (>90%)              │
      │ • Critical water level (>100cm)      │
      │ • Dangerous combinations             │
      │                                      │
      │ Generate specific warnings:          │
      │ • Alert types depend on conditions   │
      │ • Dynamic messagingbased on inputs   │
      └────────────┬────────────────────────┘
                   │
                   ▼
     ┌──────────────────────────────────────┐
     │  RECOMMENDATIONS ENGINE              │
     ├──────────────────────────────────────┤
     │ Based on risk classification:        │
     │                                      │
     │ If HIGH RISK:                        │
     │ • Evacuate to higher ground          │
     │ • Move valuables to upper floors     │
     │ • Contact emergency services         │
     │                                      │
     │ If MODERATE RISK:                    │
     │ • Prepare evacuation plan            │
     │ • Monitor closely                    │
     │ • Keep emergency kit ready           │
     │                                      │
     │ If LOW RISK:                         │
     │ • Stay informed                      │
     │ • Maintain drainage systems          │
     └────────────┬────────────────────────┘
                  │
                  ▼
     ┌──────────────────────────────────────┐
     │  WEATHER INTEGRATION                 │
     ├──────────────────────────────────────┤
     │ Optional: Get weather data:          │
     │ • Current temp                       │
     │ • Weather summary                    │
     │ • Precipitation forecast             │
     │                                      │
     │ Integrate into ensemble (5% weight)  │
     │ Provide context in response          │
     └────────────┬────────────────────────┘
                  │
                  ▼
     ┌──────────────────────────────────────┐
     │      COMPREHENSIVE RESPONSE          │
     ├──────────────────────────────────────┤
     │ {                                    │
     │   "timestamp": "...",                │
     │   "prediction": {                    │
     │     "risk": "High/Moderate/Low",     │
     │     "confident_risk": "...",         │
     │     "risk_score": 0.0-1.0,           │
     │     "risk_bounds": {...},            │
     │     "confidence": 50-100%,           │
     │     "predictedWaterLevel": ...       │
     │   },                                 │
     │   "uncertainty": {...},              │
     │   "components": {...},               │
     │   "explanations": {...},             │
     │   "weather": {...},                  │
     │   "warnings": [...],                 │
     │   "recommendations": [...],          │
     │   "anomaly_detected": boolean,       │
     │   "anomaly_confidence": 0.0-1.0      │
     │ }                                    │
     └──────────────────────────────────────┘
```

---

## 🔑 Key Components

### 1. **Input Layer**

- Accepts: rainfall, soil moisture, water level, city
- Adds metadata: timestamp, anomaly flags

### 2. **Preprocessing Layer**

- Validates inputs
- Detects outliers
- Flags anomalies

### 3. **Feature Engineering Layer**

- Extracts 11+ features from 3 raw inputs
- Maintains temporal history
- Computes derived metrics

### 4. **Model Layer (3 Parallel Engines)**

- **Neural Network**: Learns complex patterns
- **Statistical**: Domain-based calculations
- **Heuristic**: Expert rules

### 5. **Fusion Layer**

- Ensemble combination (weighted voting)
- Uncertainty quantification
- Confidence calibration

### 6. **Classification Layer**

- Converts scores to risk categories
- Applies uncertainty bounds
- Calculates confidence percentages

### 7. **Explanation Layer**

- Factor contributions
- Primary drivers
- Risk narratives

### 8. **Action Layer**

- Dynamic warnings
- Actionable recommendations
- Emergency alerts

### 9. **Output Layer**

- Comprehensive JSON response
- All components included
- Fully traceable

---

## 🔄 Information Flow

```
USER INPUT
    ↓
VALIDATION & PREPROCESSING
    ↓
FEATURE ENGINEERING (3 → 11 features)
    ↓
THREE PARALLEL PREDICTIONS
    ├─→ Neural Network
    ├─→ Statistical
    └─→ Heuristic
    ↓
ENSEMBLE FUSION (50/25/20/5% weights)
    ↓
UNCERTAINTY CALCULATION
    ↓
RISK CLASSIFICATION
    ↓
EXPLANATION GENERATION
    ↓
WARNING & RECOMMENDATION ENGINE
    ↓
COMPREHENSIVE RESPONSE
    ↓
USER OUTPUT
```

---

## 📊 Weight Distribution

### Ensemble Weights

```
Neural Network Model:     50% ████████████████████
Statistical Methods:      25% ████████████
Expert Heuristics:        20% ██████████
Weather Integration:       5% ██
```

### Why These Weights?

- **Neural Network (50%)**: Best at learning complex patterns, primary predictor
- **Statistical (25%)**: Stable, explainable, domain-grounded
- **Heuristics (20%)**: Captures expert domain knowledge
- **Weather (5%)**: Supporting signal, context awareness

---

## 🎯 Decision Boundaries

### Risk Classification Thresholds

```
Low Risk        Moderate Risk       High Risk
0.0-0.35        0.35-0.65          0.65-1.0
├──────────────┼──────────────────┼──────────┤
0.0            0.35               0.65       1.0
```

### Confidence Levels

```
Very Low        Low                 Medium              High         Very High
50-60%         60-70%              70-80%             80-90%        90-100%
```

---

## 🔐 Safety Mechanisms

1. **Input Validation**: Clip to valid ranges
2. **Outlier Detection**: Flag unusual inputs
3. **Model Ensemble**: Combine multiple sources
4. **Uncertainty Bounds**: Confidence intervals
5. **Error Handling**: Graceful degradation
6. **Logging**: Track all decisions

---

## ⚡ Performance Profile

```
Component                    Time (ms)    CPU %
─────────────────────────────────────────────────
Input Preprocessing         2-5          Low
Feature Engineering         3-8          Low
Neural Network Inference    10-15        Medium
Statistical Calculation     1-3          Low
Heuristic Evaluation        1-2          Low
Ensemble Fusion            1-2          Low
Classification              1-2          Low
XAI Generation             5-8          Low
Warnings/Recommendations   2-5          Low
─────────────────────────────────────────────────
TOTAL                      30-50 ms     Medium
```

---

## 🎓 Understanding the Ensemble

### Why Ensemble?

- **Accuracy**: Combined models predict better than single model
- **Robustness**: Diverse methods ensure stability
- **Explainability**: Can decompose contributions
- **Reliability**: Uncertainty quantification

### Example

```
If predictors agree:
  Model: 0.70
  Statistical: 0.72
  Heuristic: 0.71
  → Confidence HIGH (all agree)

If predictors disagree:
  Model: 0.80
  Statistical: 0.60
  Heuristic: 0.40
  → Confidence LOW (high uncertainty)
```

---

This architecture ensures **accurate**, **robust**, and **explainable** flood predictions!
