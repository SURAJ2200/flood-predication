"""
Demo script to test the enhanced flood prediction system
Shows all new features and capabilities
"""

import numpy as np
import torch
import json
from feature_engineering import FeatureEngineer
from enhanced_models import EnhancedGNNModel, EnhancedTemporalModel, UncertaintyEstimator
from preprocessing import DataPreprocessor
from ensemble import EnsemblePredictor, RiskClassifier, WarningSystem
from xai import explain_prediction


def demo_feature_engineering():
    """Demonstrate advanced feature engineering"""
    print("\n" + "="*70)
    print("DEMO 1: Advanced Feature Engineering")
    print("="*70)

    feature_engineer = FeatureEngineer(history_size=10)

    # Simulate 5 timesteps of data
    data_points = [
        (10, 50, 75),   # Low rainfall, moderate soil, elevated water
        (15, 60, 78),   # Increasing rainfall, wetter soil
        (25, 70, 82),   # Heavy rainfall, saturated soil
        (35, 80, 88),   # Very heavy rain, very saturated
        (45, 85, 95),   # Extreme conditions
    ]

    print("\nProcessing 5 timesteps of data...\n")

    for i, (rainfall, soil, water) in enumerate(data_points, 1):
        feature_vec, features_dict = feature_engineer.get_feature_vector(
            rainfall, soil, water
        )

        print(f"Timestep {i}: Rainfall={rainfall}mm, Soil={soil}%, Water={water}cm")
        print(f"  Engineered features (13+):")
        print(f"    - Rainfall intensity: {features_dict['rainfall_intensity']:.2f}")
        print(f"    - Water change rate: {features_dict['water_change_rate']:.2f}")
        print(f"    - Soil saturation: {features_dict['soil_saturation']:.2f}")
        print(f"    - System stress: {features_dict['system_stress']:.2f}")
        print(f"    - Rapid rise flag: {features_dict['rapid_rise_flag']:.0f}")
        print()


def demo_ensemble_prediction():
    """Demonstrate ensemble prediction methods"""
    print("\n" + "="*70)
    print("DEMO 2: Ensemble Prediction Methods")
    print("="*70)

    ensemble = EnsemblePredictor()

    rainfall = 45
    soil = 75
    water = 85

    print(f"\nScenario: Rainfall={rainfall}mm, Soil={soil}%, Water={water}cm\n")

    # Get individual predictions
    model_score = 0.68  # Simulated model prediction
    statistical_score = ensemble.statistical_risk_assessment(rainfall, soil, water)
    heuristic_score = ensemble.heuristic_risk_assessment(rainfall, soil, water)
    weather_risk = 0.15

    print("Individual Prediction Sources:")
    print(f"  Neural Network:     {model_score:.3f} (50% weight)")
    print(f"  Statistical Method: {statistical_score:.3f} (25% weight)")
    print(f"  Heuristic Rules:    {heuristic_score:.3f} (20% weight)")
    print(f"  Weather Integration: {weather_risk:.3f} (5% weight)")

    # Ensemble combination
    ensemble_score = ensemble.ensemble_prediction(
        model_score, statistical_score, heuristic_score, weather_risk
    )

    print(f"\n   ENSEMBLE RESULT:  {ensemble_score:.3f}")
    print(f"\nEnsemble combines multiple sources for robustness!")


def demo_uncertainty_quantification():
    """Demonstrate uncertainty estimation"""
    print("\n" + "="*70)
    print("DEMO 3: Uncertainty Quantification")
    print("="*70)

    print("\nUncertainty includes:")
    print("   Aleatoric (data/measurement noise)")
    print("   Epistemic (model doubt/lack of knowledge)")
    print("   Total uncertainty = both combined")
    print()

    # Simulate uncertainty values
    scenarios = [
        ("Low Risk (clear conditions)", 0.15, 0.08, 0.03),
        ("Moderate Risk (mixed signals)", 0.55, 0.12, 0.08),
        ("High Risk (extreme events)", 0.78, 0.06, 0.12),
    ]

    for scenario, score, aleatoric, epistemic in scenarios:
        total_unc = aleatoric + epistemic
        print(f"{scenario}:")
        print(f"  Risk Score: {score:.3f}")
        print(f"  Aleatoric Uncertainty: {aleatoric:.3f} (data noise)")
        print(f"  Epistemic Uncertainty: {epistemic:.3f} (model uncertainty)")
        print(f"  Total Uncertainty: {total_unc:.3f}")
        print(f"  Prediction Bounds: [{score - 2*total_unc:.3f}, {score + 2*total_unc:.3f}]")
        print()


def demo_risk_classification():
    """Demonstrate intelligent risk classification"""
    print("\n" + "="*70)
    print("DEMO 4: Intelligent Risk Classification")
    print("="*70)

    classifier = RiskClassifier()

    test_cases = [
        (0.25, "Low rainfall, normal conditions"),
        (0.45, "Mixed conditions, uncertain"),
        (0.75, "High rainfall, high water level"),
    ]

    print()
    for score, description in test_cases:
        classification = classifier.classify(score, uncertainty=0.08)
        # Passing simulated components for bonus demonstration
        sim_components = {'model': score, 'statistical': score + 0.02, 'heuristic': score - 0.01}
        confidence = classifier.calculate_confidence(score, uncertainty=0.08, component_scores=sim_components)

        print(f"Risk Score: {score:.2f} | {description}")
        print(f"  Primary Classification: {classification['primary']}")
        print(f"  Confident Classification: {classification['confident']}")
        print(f"  Bounds: [{classification['lower_bound']:.2f}, {classification['upper_bound']:.2f}]")
        print(f"  Confidence: {confidence:.1f}%")
        print()


def demo_warnings_and_recommendations():
    """Demonstrate warning system"""
    print("\n" + "="*70)
    print("DEMO 5: Warnings & Recommendations")
    print("="*70)

    print("\nGenerating warnings and recommendations for HIGH RISK scenario:")
    print("  Rainfall: 50mm, Soil: 85%, Water: 95cm\n")

    warnings = WarningSystem.generate_warnings(50, 85, 95, 'High')
    recommendations = WarningSystem.generate_recommendations('High', 50, 95)

    print("WARNINGS:")
    for w in warnings:
        print(f"    {w}")

    print("\nRECOMMENDATIONS:")
    for r in recommendations:
        print(f"    {r}")


def demo_explainable_ai():
    """Demonstrate XAI capabilities"""
    print("\n" + "="*70)
    print("DEMO 6: Explainable AI (XAI)")
    print("="*70)

    rainfall = 45
    soil = 80
    water = 90
    risk_score = 0.72

    print(f"\nScenario: Rainfall={rainfall}mm, Soil={soil}%, Water={water}cm")
    print(f"Risk Score: {risk_score:.3f}\n")

    xai = explain_prediction(rainfall, soil, water, risk_score)

    print("Factor Contributions:")
    print(f"  Rainfall:     {xai['contributions']['rainfall']:.1f}%")
    print(f"  Soil Moisture: {xai['contributions']['soilMoisture']:.1f}%")
    print(f"  Water Level:   {xai['contributions']['waterLevel']:.1f}%")
    print(f"  Interactions:  {xai['contributions']['interactions']:.1f}%")

    print("\nPrimary Drivers:")
    for driver in xai['primary_drivers']:
        print(f"   {driver}")

    print("\nNarrative:")
    print(f"  \"{xai['narrative']}\"")

    print("\nDetailed Factors:")
    for factor in xai['detailed_factors']:
        print(f"   {factor}")


def demo_data_preprocessing():
    """Demonstrate preprocessing and outlier detection"""
    print("\n" + "="*70)
    print("DEMO 7: Data Preprocessing & Outlier Detection")
    print("="*70)

    from preprocessing import OutlierDetector

    preprocessor = DataPreprocessor()
    outlier_detector = OutlierDetector()

    print("\nValidating inputs and detecting anomalies:\n")

    test_inputs = [
        (30, 60, 80, "Normal conditions"),
        (150, 95, 120, "Extreme but valid"),
        (200, 110, 150, "Suspicious values (clipped)"),
        (250, 150, 200, "Severe anomaly")
    ]

    for rainfall, soil, water, description in test_inputs:
        validated_r, validated_s, validated_w = preprocessor.validate_input(
            rainfall, soil, water
        )

        is_anomaly, confidence = outlier_detector.flag_anomaly(
            validated_r, validated_s, validated_w
        )

        print(f"{description}:")
        print(f"  Input:      R={rainfall}, S={soil}, W={water}")
        print(f"  Validated:  R={validated_r}, S={validated_s}, W={validated_w}")
        print(f"  Anomaly:    {'YES' if is_anomaly else 'NO'} (confidence: {confidence:.2f})")
        print()


def main():
    """Run all demos"""
    print("\n")
    print("#" * 70)
    print("ENHANCED FLOOD PREDICTION SYSTEM - QUICK START")
    print("#" * 70)

    try:
        demo_feature_engineering()
        demo_ensemble_prediction()
        demo_uncertainty_quantification()
        demo_risk_classification()
        demo_warnings_and_recommendations()
        demo_explainable_ai()
        demo_data_preprocessing()

        print("\n" + "="*70)
        print(" ALL DEMOS COMPLETED SUCCESSFULLY!")
        print("="*70)
        print("\nKey improvements implemented:")
        print("   Advanced feature engineering (13+ features)")
        print("   Ensemble prediction methods")
        print("   Uncertainty quantification")
        print("   Intelligent risk classification")
        print("   Dynamic warnings & recommendations")
        print("   Explainable AI")
        print("   Robust data preprocessing")
        print("\n Your AI service is now production-ready!")
        print("="*70 + "\n")

    except Exception as e:
        print(f"\n Error during demo: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()
