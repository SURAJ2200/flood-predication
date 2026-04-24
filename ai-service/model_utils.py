"""
Model persistence utilities for saving/loading trained models
"""

import torch
import pickle
import os
from pathlib import Path


class ModelCheckpoint:
    """Save and load model checkpoints"""

    def __init__(self, checkpoint_dir="checkpoints"):
        self.checkpoint_dir = Path(checkpoint_dir)
        self.checkpoint_dir.mkdir(exist_ok=True)

    def save_models(self, gnn_model, temporal_model, uncertainty_model, 
                   feature_engineer, preprocessor, version="v2.0"):
        """
        Save all models and preprocessors
        """
        timestamp = self._get_timestamp()
        model_path = self.checkpoint_dir / f"flood_prediction_{version}_{timestamp}.pt"

        checkpoint = {
            'gnn_state_dict': gnn_model.state_dict(),
            'temporal_state_dict': temporal_model.state_dict(),
            'uncertainty_state_dict': uncertainty_model.state_dict(),
            'version': version,
            'timestamp': timestamp
        }

        torch.save(checkpoint, model_path)
        print(f"✅ Models saved to {model_path}")

        # Save preprocessor
        preprocessor_path = self.checkpoint_dir / f"preprocessor_{version}_{timestamp}.pkl"
        with open(preprocessor_path, 'wb') as f:
            pickle.dump(preprocessor, f)
        print(f"✅ Preprocessor saved to {preprocessor_path}")

        # Save feature engineer
        engineer_path = self.checkpoint_dir / f"feature_engineer_{version}_{timestamp}.pkl"
        with open(engineer_path, 'wb') as f:
            pickle.dump(feature_engineer, f)
        print(f"✅ Feature engineer saved to {engineer_path}")

        return model_path, preprocessor_path, engineer_path

    def load_models(self, gnn_model, temporal_model, uncertainty_model, 
                   model_path):
        """
        Load models from checkpoint
        """
        checkpoint = torch.load(model_path)

        gnn_model.load_state_dict(checkpoint['gnn_state_dict'])
        temporal_model.load_state_dict(checkpoint['temporal_state_dict'])
        uncertainty_model.load_state_dict(checkpoint['uncertainty_state_dict'])

        print(f"✅ Models loaded from {model_path}")
        print(f"   Version: {checkpoint['version']}")
        print(f"   Timestamp: {checkpoint['timestamp']}")

        return gnn_model, temporal_model, uncertainty_model

    @staticmethod
    def _get_timestamp():
        from datetime import datetime
        return datetime.now().strftime("%Y%m%d_%H%M%S")

    def list_checkpoints(self):
        """List all available checkpoints"""
        checkpoints = list(self.checkpoint_dir.glob("*.pt"))
        if not checkpoints:
            print("No checkpoints found")
            return []

        print("Available checkpoints:")
        for cp in sorted(checkpoints, reverse=True):
            print(f"  - {cp.name}")
        return checkpoints


class ModelEvaluator:
    """Evaluate model performance metrics"""

    @staticmethod
    def calculate_metrics(predictions, ground_truth):
        """
        Calculate standard ML metrics
        
        Args:
            predictions: Model predictions (N,)
            ground_truth: True labels (N,)
        
        Returns:
            dict: metrics
        """
        from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

        mse = mean_squared_error(ground_truth, predictions)
        mae = mean_absolute_error(ground_truth, predictions)
        rmse = mse ** 0.5
        r2 = r2_score(ground_truth, predictions)

        return {
            'mse': float(mse),
            'rmse': float(rmse),
            'mae': float(mae),
            'r2_score': float(r2)
        }

    @staticmethod
    def calculate_classification_metrics(predictions_proba, ground_truth, 
                                         threshold=0.5):
        """
        Calculate classification metrics
        """
        from sklearn.metrics import (
            accuracy_score, precision_score, recall_score, 
            f1_score, confusion_matrix, roc_auc_score
        )

        predictions = (predictions_proba > threshold).astype(int)

        acc = accuracy_score(ground_truth, predictions)
        prec = precision_score(ground_truth, predictions, zero_division=0)
        rec = recall_score(ground_truth, predictions, zero_division=0)
        f1 = f1_score(ground_truth, predictions, zero_division=0)
        roc_auc = roc_auc_score(ground_truth, predictions_proba)
        cm = confusion_matrix(ground_truth, predictions)

        return {
            'accuracy': float(acc),
            'precision': float(prec),
            'recall': float(rec),
            'f1_score': float(f1),
            'roc_auc': float(roc_auc),
            'confusion_matrix': cm.tolist()
        }


class ModelProfiler:
    """Profile model performance"""

    @staticmethod
    def profile_inference_time(model, input_tensor, num_iterations=100):
        """
        Measure inference time
        """
        import time
        import torch

        times = []

        with torch.no_grad():
            for _ in range(num_iterations):
                start = time.time()
                _ = model(input_tensor)
                end = time.time()
                times.append((end - start) * 1000)  # Convert to ms

        import numpy as np
        avg_time = np.mean(times)
        std_time = np.std(times)
        min_time = np.min(times)
        max_time = np.max(times)

        return {
            'avg_ms': round(avg_time, 3),
            'std_ms': round(std_time, 3),
            'min_ms': round(min_time, 3),
            'max_ms': round(max_time, 3),
            'iterations': num_iterations
        }

    @staticmethod
    def profile_memory_usage(model):
        """
        Estimate model memory usage
        """
        total_params = sum(p.numel() for p in model.parameters())
        trainable_params = sum(p.numel() for p in model.parameters() if p.requires_grad)

        # Estimate memory (4 bytes per float32 parameter)
        param_memory_mb = (total_params * 4) / (1024 * 1024)

        return {
            'total_parameters': total_params,
            'trainable_parameters': trainable_params,
            'estimated_memory_mb': round(param_memory_mb, 2)
        }


if __name__ == "__main__":
    print("Model persistence and evaluation utilities loaded")
