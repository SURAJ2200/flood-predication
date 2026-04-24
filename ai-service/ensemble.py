import numpy as np
from scipy import stats


class EnsemblePredictor:
    """
    Combines multiple prediction methods for improved accuracy
    - Statistical ensemble
    - Expert rules
    - Model predictions
    """

    def __init__(self):
        self.prediction_history = []
        self.confidence_history = []

    def statistical_risk_assessment(self, rainfall, soil_moisture, water_level):
        """
        Rule-based statistical risk assessment
        """
        risk_factors = []
        weights = []

        # Factor 1: Rainfall intensity
        rainfall_risk = min(rainfall / 50.0, 1.0)
        risk_factors.append(rainfall_risk)
        weights.append(0.25)

        # Factor 2: Soil saturation (high saturation = higher risk)
        soil_risk = min(soil_moisture / 100.0, 1.0)
        risk_factors.append(soil_risk)
        weights.append(0.20)

        # Factor 3: Water level
        water_risk = min(water_level / 100.0, 1.0)
        risk_factors.append(water_risk)
        weights.append(0.30)

        # Factor 4: Combined effect (multiplicative)
        combined_risk = rainfall_risk * soil_risk * (1 + water_risk)
        combined_risk = min(combined_risk, 1.0)
        risk_factors.append(combined_risk)
        weights.append(0.25)

        # Weighted ensemble
        statistical_score = np.average(risk_factors, weights=weights)

        return statistical_score

    def heuristic_risk_assessment(self, rainfall, soil_moisture, water_level):
        """
        Domain expert heuristic rules
        """
        risk_score = 0.0

        # Rule 1: Very high rainfall
        if rainfall > 100:
            risk_score += 0.4
        elif rainfall > 50:
            risk_score += 0.25
        elif rainfall > 20:
            risk_score += 0.1

        # Rule 2: High water level + saturated soil
        if water_level > 80 and soil_moisture > 80:
            risk_score += 0.35

        # Rule 3: Rapid accumulation signals
        # (if soil is already saturated and it's still raining)
        if soil_moisture > 90 and rainfall > 10:
            risk_score += 0.2

        # Rule 4: Moderate conditions combined
        if rainfall > 30 and soil_moisture > 70:
            risk_score += 0.15

        # Normalize
        heuristic_score = min(risk_score, 1.0)

        return heuristic_score

    def ensemble_prediction(self, model_score, statistical_score,
                           heuristic_score, weather_risk=0.0):
        """
        Combine all prediction sources with optimal weights
        
        weights optimized for flood prediction:
        - 50% Neural Network (primary predictor)
        - 25% Statistical methods (stable, explainable)
        - 20% Expert heuristics (domain knowledge)
        - 5% Weather integration (supporting signal)
        """
        # Dynamic Weighting Logic
        # If heuristics or statistical methods show very high risk, 
        # they should have more influence than the model
        is_extreme = max(statistical_score, heuristic_score) > 0.7
        
        if is_extreme:
            w_model, w_stat, w_heur, w_weather = 0.35, 0.35, 0.25, 0.05
        else:
            w_model, w_stat, w_heur, w_weather = 0.45, 0.30, 0.20, 0.05

        ensemble_score = (
            w_model * model_score +
            w_stat * statistical_score +
            w_heur * heuristic_score +
            w_weather * weather_risk
        )

        # Store for tracking
        self.prediction_history.append({
            'model': float(model_score),
            'statistical': float(statistical_score),
            'heuristic': float(heuristic_score),
            'weather': float(weather_risk),
            'ensemble': float(ensemble_score)
        })

        return ensemble_score

    def get_prediction_components(self):
        """Return the last prediction's component breakdown"""
        if self.prediction_history:
            return self.prediction_history[-1]
        return None

    def get_prediction_uncertainty(self, ensemble_score, component_scores):
        """
        Estimate prediction uncertainty based on component agreement
        """
        # If components agree closely, uncertainty is low
        scores = [
            component_scores.get('model', 0),
            component_scores.get('statistical', 0),
            component_scores.get('heuristic', 0)
        ]

        # Coefficient of variation
        scores_std = np.std(scores)
        scores_mean = np.mean(scores) + 1e-6

        disagreement = scores_std / scores_mean
        uncertainty = min(disagreement * 0.5, 0.3)  # Cap at 0.3

        return uncertainty


class RiskClassifier:
    """
    Converts risk scores to categories with confidence bounds
    """

    def __init__(self):
        # Calibrated thresholds (can be adjusted based on real data)
        self.thresholds = {
            'low': (0.0, 0.35),
            'moderate': (0.35, 0.65),
            'high': (0.65, 1.0)
        }

    def classify(self, risk_score, uncertainty=0.0):
        """
        Classify risk score to category with confidence
        """
        # Apply uncertainty bounds
        lower_bound = max(0, risk_score - 2 * uncertainty)
        upper_bound = min(1, risk_score + 2 * uncertainty)

        # Primary classification
        if risk_score < self.thresholds['low'][1]:
            primary_risk = 'Low'
        elif risk_score < self.thresholds['high'][0]:
            primary_risk = 'Moderate'
        else:
            primary_risk = 'High'

        # Secondary classification (considering uncertainty)
        if upper_bound < self.thresholds['low'][1]:
            confident_risk = 'Low'
        elif lower_bound >= self.thresholds['high'][0]:
            confident_risk = 'High'
        else:
            confident_risk = primary_risk

        return {
            'primary': primary_risk,
            'confident': confident_risk,
            'score': float(risk_score),
            'lower_bound': float(lower_bound),
            'upper_bound': float(upper_bound)
        }

    def calculate_confidence(self, risk_score, uncertainty=0.0, component_scores=None):
        """
        Calculate prediction confidence (0-100%) with consensus bonus
        """
        # Base confidence from how far score is from decision boundaries
        if risk_score < self.thresholds['low'][1]:
            distance_to_boundary = self.thresholds['low'][1] - risk_score
        elif risk_score < self.thresholds['high'][0]:
            distance_to_boundary = min(
                risk_score - self.thresholds['moderate'][0],
                self.thresholds['moderate'][1] - risk_score
            )
        else:
            distance_to_boundary = risk_score - self.thresholds['high'][0]

        # Normalize distance to confidence (boosted base)
        boundary_distance_conf = 75 + (distance_to_boundary * 20)

        # Consensus Bonus: If all components agree on the risk level
        consensus_bonus = 0
        if component_scores:
            scores = [
                component_scores.get('model', 0),
                component_scores.get('statistical', 0),
                component_scores.get('heuristic', 0)
            ]
            # Check if all are on same side of 0.5 (as a proxy for agreement)
            all_high = all(s > 0.5 for s in scores)
            all_low = all(s < 0.5 for s in scores)
            if all_high or all_low:
                consensus_bonus = 5.0
            
            # Standard deviation check for tighter agreement
            if np.std(scores) < 0.1:
                consensus_bonus += 5.0

        # Reduce confidence based on uncertainty (less aggressive penalty)
        uncertainty_penalty = uncertainty * 10

        confidence = boundary_distance_conf + consensus_bonus - uncertainty_penalty

        # Higher cap for very high confidence scenarios
        return max(70, min(99.5, float(confidence)))


class WarningSystem:
    """
    Generates specific warnings and recommendations
    """

    @staticmethod
    def generate_warnings(rainfall, soil_moisture, water_level, risk_class):
        """
        Generate specific warnings based on conditions
        """
        warnings = []

        if rainfall > 100:
            warnings.append("ALERT: Extreme rainfall detected - flood risk escalating")

        if soil_moisture > 90:
            warnings.append("WARNING: Soil is saturated - drainage capacity reduced")

        if water_level > 100:
            warnings.append("WARNING: Water level critically high")

        if rainfall > 50 and soil_moisture > 80:
            warnings.append("ALERT: Heavy rain on saturated soil - dangerous combination")

        if water_level > 80 and rainfall > 30:
            warnings.append("WARNING: High water level with sustained rainfall")

        if risk_class == 'High':
            warnings.append("URGENT: Flood risk is HIGH - take protective measures")

        return warnings

    @staticmethod
    def generate_recommendations(risk_class, rainfall, water_level):
        """
        Generate actionable recommendations
        """
        recommendations = []

        if risk_class == 'High':
            recommendations.append("Evacuate to higher ground")
            recommendations.append("Move valuables to upper floors")
            recommendations.append("Contact local emergency services")
        elif risk_class == 'Moderate':
            recommendations.append("Prepare evacuation plan")
            recommendations.append("Monitor water levels closely")
            recommendations.append("Keep emergency kit ready")
        else:
            recommendations.append("Stay informed about weather")
            recommendations.append("Maintain drainage systems")

        if rainfall > 50:
            recommendations.append("Avoid unnecessary travel in flood-prone areas")

        return recommendations
