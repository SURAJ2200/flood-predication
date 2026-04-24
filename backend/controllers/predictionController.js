import axios from "axios";
import Prediction from "../models/Prediction.js";

export const createPrediction = async (req, res) => {
  try {
    const data = req.body;

    if (
      data.rainfall === undefined ||
      data.soilMoisture === undefined ||
      data.waterLevel === undefined
    ) {
      return res.status(400).json({ message: "Missing input data" });
    }

    // ---------- CALL AI SERVICE ----------
    const ai = await axios.post("http://localhost:8000/predict", {
      rainfall: Number(data.rainfall),
      soilMoisture: Number(data.soilMoisture),
      waterLevel: Number(data.waterLevel),
      city: data.city
    });

    // ---------- SAVE ----------
    const saved = await Prediction.create({
      ...data,
      risk: ai.data.prediction?.risk,
      confidence: ai.data.prediction?.confidence,
      predictedWaterLevel: ai.data.prediction?.predictedWaterLevel,
      explanations: ai.data.explanations,
      components: ai.data.components,
      weather: ai.data.weather
    });

    res.json(saved);
  } catch (error) {
    if (error.response) {
      console.error("AI Service Error:", error.response.data);
      res.status(error.response.status).json({ 
        message: "AI prediction service error", 
        details: error.response.data 
      });
    } else {
      console.error("Prediction Error:", error.message);
      res.status(500).json({ message: "Internal server error during prediction" });
    }
  }
};

export const getLatestPrediction = async (req, res) => {
  const latest = await Prediction.findOne().sort({ createdAt: -1 });
  res.json(latest);
};

export const getAllPredictions = async (req, res) => {
  const predictions = await Prediction.find().sort({ createdAt: -1 });
  res.json(predictions);
};

export const deletePrediction = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Prediction.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Prediction not found" });
    }
    res.json({ message: "Prediction deleted successfully", id });
  } catch (error) {
    console.error("Delete Error:", error.message);
    res.status(500).json({ message: "Error deleting prediction" });
  }
};

export const getEnvironmentData = async (req, res) => {
  try {
    const { city, lat, lon } = req.query;
    let url = `http://localhost:8000/environment-data?`;
    
    if (lat && lon) {
      url += `lat=${lat}&lon=${lon}`;
    } else if (city) {
      url += `city=${city}`;
    } else {
      return res.status(400).json({ message: "Location information required" });
    }

    console.log(`[BACKEND] Proxying environment request to AI service: ${url}`);
    
    const response = await axios.get(url, { timeout: 5000 });
    
    // Return the real data from AI service
    return res.json(response.data);
    
  } catch (error) {
    // If AI service is down or failing, we return SAFE BASELINE DATA
    // instead of a 500 error. This keeps the website working!
    console.warn(`[WARNING] AI Service unreachable or erroring. Using baseline defaults. Error: ${error.message}`);
    
    return res.json({
      rainfall: 0.0,
      soilMoisture: 0.35,
      waterLevel: 0.5,
      flowRate: 0.5,
      isSimulated: true
    });
  }
};
