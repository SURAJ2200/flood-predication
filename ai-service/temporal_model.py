import torch
import torch.nn as nn

class TemporalEnsemble(nn.Module):
    def __init__(self):
        super().__init__()

        # Short-term dynamics (recent rainfall / surge)
        self.gru = nn.GRU(
            input_size=16,
            hidden_size=8,
            batch_first=True
        )

        # Long-term seasonal memory
        self.lstm = nn.LSTM(
            input_size=16,
            hidden_size=8,
            batch_first=True
        )

        # Fusion (NO sigmoid here)
        self.fc = nn.Sequential(
            nn.Linear(16, 16),
            nn.ReLU(),
            nn.Linear(16, 1)   # raw risk score (logit)
        )

    def forward(self, x):
        """
        x shape: (batch, time_steps, 16)
        """

        # Temporal processing
        gru_out, _ = self.gru(x)
        lstm_out, _ = self.lstm(x)

        # Last timestep
        gru_feat = gru_out[:, -1, :]
        lstm_feat = lstm_out[:, -1, :]

        # Combine short + long term
        combined = torch.cat([gru_feat, lstm_feat], dim=1)

        # Raw risk score (logit)
        risk_logit = self.fc(combined)

        return risk_logit
