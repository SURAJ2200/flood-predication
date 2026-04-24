import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

/**
 * Async action: calls backend API
 * (Backend will be added later)
 */
export const predictFlood = createAsyncThunk(
  "prediction/predictFlood",
  async (inputData) => {
    // TEMP URL (backend later)
    const response = await axios.post(
      "http://localhost:5000/api/predict",
      inputData
    );
    return response.data;
  }
);

const predictionSlice = createSlice({
  name: "prediction",
  initialState: {
    loading: false,
    result: null,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(predictFlood.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(predictFlood.fulfilled, (state, action) => {
        state.loading = false;
        state.result = action.payload;
      })
      .addCase(predictFlood.rejected, (state, action) => {
        state.loading = false;
        state.error = "Prediction failed";
      });
  },
});

export default predictionSlice.reducer;
