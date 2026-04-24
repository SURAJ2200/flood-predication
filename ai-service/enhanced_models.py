import torch
import torch.nn as nn
import numpy as np


class EnhancedGNNModel(nn.Module):
    """
    Enhanced Spatial Graph Neural Network
    - Multi-layer processing
    - Skip connections
    - Better feature extraction
    """

    def __init__(self, input_dim=11, hidden_dim=32):
        super().__init__()

        # ===== FEATURE EXTRACTION LAYERS =====
        self.feature_encoder = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.BatchNorm1d(hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim, hidden_dim),
            nn.BatchNorm1d(hidden_dim),
            nn.ReLU()
        )

        # ===== SPATIAL CONTEXT LAYERS =====
        # Learn spatial relationships between features
        self.spatial_transformer = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim),
            nn.ReLU(),
            nn.Linear(hidden_dim, hidden_dim),
            nn.Sigmoid()  # Attention weights
        )

        # ===== RISK ASSESSMENT LAYERS =====
        self.risk_assessor = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.BatchNorm1d(hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 2, hidden_dim // 4),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim // 4, 16)
        )

    def forward(self, x):
        """
        x shape: (batch_size, 11) - engineered features
        """
        # Feature extraction
        encoded = self.feature_encoder(x)

        # Spatial attention
        spatial_weight = self.spatial_transformer(encoded)
        spatially_weighted = encoded * spatial_weight

        # Add skip connection
        combined = encoded + spatially_weighted

        # Risk assessment
        risk_features = self.risk_assessor(combined)

        return risk_features


class EnhancedTemporalModel(nn.Module):
    """
    Enhanced Temporal Model with Dual RNN Architecture
    - Bidirectional processing
    - Attention mechanism
    - Better state fusion
    """

    def __init__(self, input_dim=16, hidden_dim=32):
        super().__init__()

        # ===== SHORT-TERM DYNAMICS (GRU) =====
        self.gru = nn.GRU(
            input_size=input_dim,
            hidden_size=hidden_dim,
            num_layers=2,
            batch_first=True,
            dropout=0.2,
            bidirectional=True
        )

        # ===== LONG-TERM PATTERNS (LSTM) =====
        self.lstm = nn.LSTM(
            input_size=input_dim,
            hidden_size=hidden_dim,
            num_layers=2,
            batch_first=True,
            dropout=0.2,
            bidirectional=True
        )

        # ===== ATTENTION MECHANISM =====
        self.attention = nn.Sequential(
            nn.Linear(hidden_dim * 4, hidden_dim * 2),
            nn.ReLU(),
            nn.Linear(hidden_dim * 2, hidden_dim * 4),
            nn.Softmax(dim=1)
        )

        # ===== FUSION & OUTPUT =====
        self.fusion = nn.Sequential(
            nn.Linear(hidden_dim * 4, hidden_dim * 2),
            nn.BatchNorm1d(hidden_dim * 2),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim * 2, hidden_dim),
            nn.ReLU(),
            nn.Linear(hidden_dim, 1)  # Raw risk score
        )

    def forward(self, x):
        """
        x shape: (batch_size, time_steps, 16)
        """
        # Process with GRU (short-term)
        gru_out, _ = self.gru(x)
        gru_feat = gru_out[:, -1, :]  # Last timestep

        # Process with LSTM (long-term)
        lstm_out, _ = self.lstm(x)
        lstm_feat = lstm_out[:, -1, :]  # Last timestep

        # Combine with attention
        combined = torch.cat([gru_feat, lstm_feat], dim=1)
        attention_weights = self.attention(combined)
        attended = combined * attention_weights

        # Final fusion
        risk_logit = self.fusion(attended)

        return risk_logit


class UncertaintyEstimator(nn.Module):
    """
    Estimates prediction uncertainty using uncertainty quantification
    """

    def __init__(self):
        super().__init__()

        # Aleatoric uncertainty (data uncertainty)
        self.aleatoric = nn.Sequential(
            nn.Linear(16, 16),
            nn.ReLU(),
            nn.Linear(16, 1),
            nn.Softplus()  # Ensure positive
        )

        # Epistemic uncertainty (model uncertainty)
        self.epistemic = nn.Sequential(
            nn.Linear(16, 16),
            nn.ReLU(),
            nn.Linear(16, 1),
            nn.Softplus()  # Ensure positive
        )

    def forward(self, features):
        """
        features shape: (batch_size, 16)
        Returns: aleatoric_uncertainty, epistemic_uncertainty
        """
        aleatoric = self.aleatoric(features)
        epistemic = self.epistemic(features)
        return aleatoric, epistemic
