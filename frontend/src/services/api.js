import axios from "axios";

export const createPrediction = (data) =>
  axios.post("http://localhost:5000/api/predictions", data);

export const getLatestPrediction = () =>
  axios.get("http://localhost:5000/api/predictions/latest");

export const getHistory = () =>
  axios.get("http://localhost:5000/api/predictions");

export const deletePrediction = (id) =>
  axios.delete(`http://localhost:5000/api/predictions/${id}`);

export const getEnvironmentData = (params) => {
  const { city, lat, lon } = params;
  let url = `http://localhost:5000/api/predictions/environment-data?`;
  if (lat && lon) url += `lat=${lat}&lon=${lon}`;
  else if (city) url += `city=${city}`;
  return axios.get(url);
};
