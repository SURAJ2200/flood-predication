import numpy as np
from sklearn.preprocessing import StandardScaler, RobustScaler
import warnings

warnings.filterwarnings('ignore')


class DataPreprocessor:
    """
    Robust data preprocessing and normalization
    - Handles outliers
    - Normalizes features
    - Validates inputs
    """

    def __init__(self):
        self.scaler = RobustScaler()  # Better for outliers than StandardScaler
        self.fitted = False

        # Known valid ranges for each input
        self.valid_ranges = {
            'rainfall': (0, 200),        # mm
            'soilMoisture': (0, 100),   # percentage
            'waterLevel': (0, 150)       # cm
        }

    def fit(self, rainfall_data=None, soil_data=None, water_data=None):
        """
        Fit the scaler with reference data
        """
        if rainfall_data is not None and soil_data is not None and water_data is not None:
            X = np.column_stack([rainfall_data, soil_data, water_data])
            self.scaler.fit(X)
            self.fitted = True
        else:
            # Use default ranges as fallback
            self.fitted = True

    def validate_input(self, rainfall, soil_moisture, water_level):
        """
        Validate and clip inputs to reasonable ranges
        """
        rainfall = np.clip(rainfall, 0, self.valid_ranges['rainfall'][1])
        soil_moisture = np.clip(soil_moisture, 0, self.valid_ranges['soilMoisture'][1])
        water_level = np.clip(water_level, 0, self.valid_ranges['waterLevel'][1])

        return rainfall, soil_moisture, water_level

    def normalize(self, rainfall, soil_moisture, water_level):
        """
        Normalize inputs using fitted scaler
        """
        if not self.fitted:
            self.fit()

        X = np.array([[rainfall, soil_moisture, water_level]], dtype=np.float32)

        try:
            X_normalized = self.scaler.transform(X)[0]
        except:
            # Fallback to manual normalization
            ranges = np.array([
                self.valid_ranges['rainfall'][1],
                self.valid_ranges['soilMoisture'][1],
                self.valid_ranges['waterLevel'][1]
            ])
            X_normalized = X[0] / (ranges + 1e-6)

        return X_normalized

    def denormalize(self, values):
        """
        Denormalize values back to original scale
        """
        try:
            return self.scaler.inverse_transform([values])[0]
        except:
            ranges = np.array([
                self.valid_ranges['rainfall'][1],
                self.valid_ranges['soilMoisture'][1],
                self.valid_ranges['waterLevel'][1]
            ])
            return values * ranges


class OutlierDetector:
    """
    Detects and handles anomalous inputs
    """

    def __init__(self, z_threshold=3.0):
        self.z_threshold = z_threshold
        self.mean = None
        self.std = None

    def fit(self, data):
        """Fit outlier detector with training data"""
        self.mean = np.mean(data, axis=0)
        self.std = np.std(data, axis=0)

    def is_outlier(self, sample):
        """
        Detect if sample is an outlier using Z-score method
        sample: [rainfall, soil_moisture, water_level]
        """
        if self.mean is None:
            return False

        z_scores = np.abs((sample - self.mean) / (self.std + 1e-6))
        return np.any(z_scores > self.z_threshold)

    def flag_anomaly(self, rainfall, soil_moisture, water_level):
        """
        Flag if inputs contain anomalies
        Returns: (is_anomalous, anomaly_confidence)
        """
        sample = np.array([rainfall, soil_moisture, water_level])

        if self.mean is None:
            # Default thresholds if not fitted
            is_anomalous = (
                rainfall > 150 or
                soil_moisture > 120 or
                water_level > 200
            )
            confidence = 0.3 if is_anomalous else 0.0
        else:
            is_anomalous = bool(self.is_outlier(sample))
            z_scores = np.abs((sample - self.mean) / (self.std + 1e-6))
            confidence = float(np.max(z_scores))

        return is_anomalous, confidence


class FeatureNormalizer:
    """
    Normalizes engineered features to (0, 1) range
    """

    def __init__(self):
        self.feature_stats = {}

    def fit(self, features_list):
        """
        Fit normalization parameters from historical features
        features_list: list of feature dicts
        """
        if not features_list:
            return

        # Compute stats for each feature
        feature_names = features_list[0].keys()

        for feat_name in feature_names:
            values = [f.get(feat_name, 0) for f in features_list]
            values = np.array(values)

            self.feature_stats[feat_name] = {
                'min': np.min(values),
                'max': np.max(values),
                'mean': np.mean(values),
                'std': np.std(values)
            }

    def normalize(self, features):
        """
        Normalize a feature dict to (0, 1) range
        """
        normalized = {}

        for feat_name, value in features.items():
            if feat_name not in self.feature_stats:
                # Use default normalization
                normalized[feat_name] = max(0, min(1, value / 100)) if value != 0 else 0
            else:
                stats = self.feature_stats[feat_name]
                range_val = stats['max'] - stats['min'] + 1e-6

                normalized_val = (value - stats['min']) / range_val
                normalized[feat_name] = max(0, min(1, normalized_val))

        return normalized
