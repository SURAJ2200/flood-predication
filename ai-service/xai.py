import numpy as np


def explain_prediction(rainfall, soil, water, risk_score):
    """
    Enhanced Explainable AI (XAI)
    Provides detailed, interpretable explanations of predictions
    """

    # ========== FACTOR CONTRIBUTIONS ==========
    # Normalize inputs for contribution calculation
    max_rainfall = 200  # mm
    max_soil = 100     # percentage
    max_water = 150    # cm

    rainfall_norm = min(rainfall / max_rainfall, 1.0)
    soil_norm = min(soil / max_soil, 1.0)
    water_norm = min(water / max_water, 1.0)

    # Calculate individual contributions
    rainfall_impact = rainfall_norm * (1 + risk_score * 0.5)
    soil_impact = soil_norm * (1 + risk_score * 0.4)
    water_impact = water_norm * (1 + risk_score * 0.6)

    # Interactions (combined effects are stronger)
    interaction_effect = (rainfall_norm * soil_norm + 
                         soil_norm * water_norm + 
                         rainfall_norm * water_norm) * 0.3

    # Total evidence
    total_evidence = rainfall_impact + soil_impact + water_impact + interaction_effect + 1e-6

    # Normalize to percentages
    rainfall_contrib = (rainfall_impact / total_evidence) * 100
    soil_contrib = (soil_impact / total_evidence) * 100
    water_contrib = (water_impact / total_evidence) * 100
    interaction_contrib = (interaction_effect / total_evidence) * 100

    # ========== NARRATIVE EXPLANATIONS ==========
    explanations = {
        "rainfall": round(float(rainfall_contrib), 1),
        "soilMoisture": round(float(soil_contrib), 1),
        "waterLevel": round(float(water_contrib), 1),
        "interactions": round(float(interaction_contrib), 1)
    }

    # ========== DETAILED INTERPRETATION ==========
    interpretation = []

    # Rainfall interpretation
    if rainfall > 100:
        interpretation.append("Extreme rainfall is the PRIMARY driver of flood risk")
    elif rainfall > 50:
        interpretation.append("Heavy rainfall significantly increases flood risk")
    elif rainfall > 20:
        interpretation.append("Moderate rainfall contributes to elevated risk")
    else:
        interpretation.append("Rainfall levels are relatively low")

    # Soil interpretation
    if soil > 85:
        interpretation.append("Soil is near saturation - drainage capacity severely limited")
    elif soil > 70:
        interpretation.append("Soil saturation is high - reduced infiltration capacity")
    elif soil > 50:
        interpretation.append("Soil moisture levels are moderate")
    else:
        interpretation.append("Soil has good absorption capacity")

    # Water level interpretation
    if water > 120:
        interpretation.append("Water level is CRITICALLY HIGH - immediate flood risk")
    elif water > 80:
        interpretation.append("Water level is elevated - concerning situation")
    elif water > 50:
        interpretation.append("Water level is moderate")
    else:
        interpretation.append("Water level is within normal ranges")

    # Combined effects
    if rainfall > 50 and soil > 70:
        interpretation.append("⚠️ DANGEROUS: Heavy rain falling on saturated soil")

    if water > 100 and rainfall > 30:
        interpretation.append("⚠️ CRITICAL: High water + sustained rain = imminent flood risk")

    # ========== KEY DRIVERS ==========
    drivers = []

    if rainfall_contrib > 35:
        drivers.append(f"Rainfall ({rainfall_contrib:.0f}%)")
    if water_contrib > 35:
        drivers.append(f"Water Level ({water_contrib:.0f}%)")
    if soil_contrib > 25:
        drivers.append(f"Soil Saturation ({soil_contrib:.0f}%)")
    if interaction_contrib > 15:
        drivers.append(f"Combined Effects ({interaction_contrib:.0f}%)")

    # ========== RISK ASSESSMENT NARRATIVE ==========
    risk_narrative = ""

    if risk_score >= 0.7:
        risk_narrative = (
            "FLOOD RISK IS HIGH. Multiple dangerous conditions detected. "
            "Immediate protective action recommended."
        )
    elif risk_score >= 0.5:
        risk_narrative = (
            "FLOOD RISK IS MODERATE. Several concerning conditions present. "
            "Prepare emergency response plans."
        )
    elif risk_score >= 0.3:
        risk_narrative = (
            "FLOOD RISK IS ELEVATED. Monitor situation closely. "
            "Be prepared for escalation."
        )
    else:
        risk_narrative = (
            "FLOOD RISK IS LOW. Environmental conditions are favorable. "
            "Continue monitoring."
        )

    # ========== BUILD COMPREHENSIVE XAI RESPONSE ==========
    return {
        "contributions": explanations,
        "primary_drivers": drivers,
        "narrative": risk_narrative,
        "detailed_factors": interpretation,
        "confidence_indicators": {
            "agreement_strong": all(
                abs(c - np.mean([rainfall_contrib, soil_contrib, water_contrib])) < 30
                for c in [rainfall_contrib, soil_contrib, water_contrib]
            ),
            "consensus_value": round(float(np.mean([rainfall_contrib, soil_contrib, water_contrib])), 1)
        }
    }
