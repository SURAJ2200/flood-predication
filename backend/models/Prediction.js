import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema({
  // ---------- LOCATION ----------
  city: {
    type: String,
    default: "Unknown"
  },
  state: {
    type: String,
    default: "Unknown"
  },
  latitude: Number,
  longitude: Number,

  // ---------- INPUT DATA ----------
  rainfall: Number,
  soilMoisture: Number,
  waterLevel: Number,
  flowRate: Number,
  timeframe: Number,

  // ---------- AI OUTPUT ----------
  risk: String,
  confidence: Number,
  predictedWaterLevel: Number,

  // ---------- EXPLAINABLE AI ----------
  explanations: {
    type: mongoose.Schema.Types.Mixed
  },
  components: {
    type: mongoose.Schema.Types.Mixed
  },

  // ---------- REAL-TIME CONTEXT ----------
  weather: {
    summary: String,
    temp: Number,
    rain_forecast: Number
  },

  // ---------- METADATA ----------
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Prediction", predictionSchema);
