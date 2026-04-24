import numpy as np
from collections import deque

class FeatureEngineer:
    """
    Advanced feature engineering for flood prediction
    Extracts meaningful signals from raw inputs
    """
    
    def __init__(self, history_size=10):
        self.history_size = history_size
        self.rainfall_history = deque(maxlen=history_size)
        self.water_history = deque(maxlen=history_size)
        self.soil_history = deque(maxlen=history_size)
    
    def extract_features(self, rainfall, soil_moisture, water_level):
        """
        Extract engineered features from raw inputs
        Returns: dict with 12+ engineered features
        """
        
        # Update historical data
        self.rainfall_history.append(rainfall)
        self.water_history.append(water_level)
        self.soil_history.append(soil_moisture)
        
        features = {}
        
        # ========== RATE-OF-CHANGE FEATURES ==========
        # Detect rapid changes (indicators of risk)
        if len(self.water_history) >= 2:
            water_change_rate = self.water_history[-1] - self.water_history[-2]
            features['water_change_rate'] = water_change_rate
        else:
            features['water_change_rate'] = 0
        
        if len(self.rainfall_history) >= 2:
            rainfall_intensity = rainfall - self.rainfall_history[-2] if len(self.rainfall_history) >= 2 else rainfall
            features['rainfall_intensity'] = max(rainfall_intensity, 0)
        else:
            features['rainfall_intensity'] = rainfall
        
        # ========== SATURATION & RATIO FEATURES ==========
        # Soil saturation ratio (0-1, higher = more saturated = more vulnerable)
        soil_saturation = min(soil_moisture / 100.0, 1.0)
        features['soil_saturation'] = soil_saturation
        
        # Water to soil relationship
        # Higher water level + high soil saturation = higher risk
        water_soil_interaction = water_level * soil_saturation
        features['water_soil_interaction'] = water_soil_interaction
        
        # ========== TREND FEATURES ==========
        # Average water level (stability indicator)
        avg_water = np.mean(list(self.water_history)) if len(self.water_history) > 0 else water_level
        features['avg_water_level'] = avg_water
        
        # Water level deviation from mean
        water_deviation = water_level - avg_water
        features['water_deviation'] = water_deviation

        # Saturation Acceleration: How fast is soil saturation increasing?
        if len(self.soil_history) >= 2:
            saturation_acceleration = (self.soil_history[-1] - self.soil_history[-2]) / 100.0
            features['saturation_acceleration'] = max(saturation_acceleration, 0)
        else:
            features['saturation_acceleration'] = 0
        
        # ========== ACCUMULATION FEATURES ==========
        # Cumulative rainfall (indicates sustained wet conditions)
        cumulative_rainfall = sum(self.rainfall_history) if len(self.rainfall_history) > 0 else rainfall
        features['cumulative_rainfall'] = cumulative_rainfall
        
        # Average rainfall trend
        avg_rainfall = np.mean(list(self.rainfall_history)) if len(self.rainfall_history) > 0 else rainfall
        features['avg_rainfall'] = avg_rainfall
        
        # ========== STRESS INDICATORS ==========
        # System stress: combines multiple stressors
        normalized_water = min(water_level / 100.0, 1.0)  # Assuming max water ~100 units
        normalized_rainfall = min(rainfall / 50.0, 1.0)   # Assuming max rainfall ~50 units
        normalized_soil = soil_saturation
        
        # Weighted stress (higher = more stressed system)
        system_stress = (0.45 * normalized_water + 
                        0.35 * normalized_rainfall + 
                        0.20 * normalized_soil)
        features['system_stress'] = system_stress

        # Pressure Index: Cumulative rainfall combined with current water level
        pressure_index = (cumulative_rainfall / 100.0) * (water_level / 50.0)
        features['pressure_index'] = min(pressure_index, 2.0)
        
        # ========== EMERGENCY INDICATORS ==========
        # Rapid water rise danger
        rapid_rise = 1.0 if water_deviation > 5 else 0.0
        features['rapid_rise_flag'] = rapid_rise
        
        # Heavy rainfall event
        heavy_rain = 1.0 if rainfall > 30 else 0.0
        features['heavy_rain_flag'] = heavy_rain
        
        # Saturated soil danger
        saturated_soil = 1.0 if soil_saturation > 0.8 else 0.0
        features['saturated_soil_flag'] = saturated_soil
        
        return features
    
    def get_feature_vector(self, rainfall, soil_moisture, water_level):
        """
        Returns engineered features as numpy array (ordered)
        """
        features = self.extract_features(rainfall, soil_moisture, water_level)
        
        # Ordered vector for model input
        feature_keys = [
            'rainfall_intensity',
            'water_change_rate',
            'soil_saturation',
            'water_soil_interaction',
            'water_deviation',
            'system_stress',
            'cumulative_rainfall',
            'avg_rainfall',
            'pressure_index',
            'saturation_acceleration',
            'rapid_rise_flag',
            'heavy_rain_flag',
            'saturated_soil_flag'
        ]
        
        vector = np.array([features.get(k, 0) for k in feature_keys], dtype=np.float32)
        return vector, features
    
    def reset(self):
        """Reset historical data"""
        self.rainfall_history.clear()
        self.water_history.clear()
        self.soil_history.clear()
