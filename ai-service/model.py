import torch
from gnn_model import SimpleGNN
from temporal_model import GRUModel

gnn = SimpleGNN()
gru = GRUModel()

def predict_flood(data):
    features = torch.tensor([[
        data["rainfall"],
        data["soilMoisture"],
        data["waterLevel"]
    ]], dtype=torch.float32)

    spatial = gnn(features)
    temporal_input = spatial.unsqueeze(1)
    output = gru(temporal_input)

    score = output.item()

    if score > 0.7:
        risk, confidence = "High", 92
    elif score > 0.4:
        risk, confidence = "Moderate", 80
    else:
        risk, confidence = "Low", 65

    return {
        "risk": risk,
        "confidence": confidence,
        "features": data
    }
