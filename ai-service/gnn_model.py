import torch
import torch.nn as nn

class GNNModel(nn.Module):
    """
    Lightweight spatial encoder (pseudo-GNN)
    Encodes environmental + spatial risk context
    """

    def __init__(self):
        super().__init__()

        # Node feature encoder
        self.node_fc = nn.Sequential(
            nn.Linear(3, 16),
            nn.ReLU(),
            nn.Linear(16, 16),
            nn.ReLU()
        )

        # Spatial context weighting
        self.spatial_attention = nn.Sequential(
            nn.Linear(16, 16),
            nn.Sigmoid()
        )

    def forward(self, x):
        """
        x shape: (batch, features)
        features = [rainfall, soilMoisture, waterLevel]
        """

        node_embedding = self.node_fc(x)

        # Spatial weighting (simulates neighborhood influence)
        spatial_weight = self.spatial_attention(node_embedding)

        # Apply spatial context
        spatial_output = node_embedding * spatial_weight

        return spatial_output
