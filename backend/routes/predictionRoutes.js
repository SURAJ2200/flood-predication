import express from "express";
import {
  createPrediction,
  getLatestPrediction,
  getAllPredictions,
  deletePrediction,
  getEnvironmentData
} from "../controllers/predictionController.js";

const router = express.Router();

router.post("/", createPrediction);
router.get("/latest", getLatestPrediction);
router.get("/", getAllPredictions);
router.delete("/:id", deletePrediction);
router.get("/environment-data", getEnvironmentData);

export default router;
