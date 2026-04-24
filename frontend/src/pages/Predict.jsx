import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { searchLocations, getLocationByName, DEFAULT_LOCATIONS } from "../services/locationService";
import { createPrediction, getEnvironmentData } from "../services/api";

export default function Predict() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    city: "",
    state: "",
    latitude: "",
    longitude: "",
    rainfall: "",
    soilMoisture: "",
    waterLevel: "",
    flowRate: "",
    timeframe: "24"
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [locationSearch, setLocationSearch] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const searchRef = useRef(null);

  // Handle location search input
  const handleLocationSearch = (e) => {
    const query = e.target.value;
    setLocationSearch(query);

    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    if (query.length >= 2) {
      setIsSearchingLocation(true);
      const timeoutId = setTimeout(async () => {
        const suggestions = await searchLocations(query);
        setLocationSuggestions(suggestions);
        setShowSuggestions(true);
        setIsSearchingLocation(false);
      }, 600);
      setSearchTimeout(timeoutId);
    } else {
      setLocationSuggestions([]);
      setShowSuggestions(false);
      setIsSearchingLocation(false);
    }
  };

  // Handle location selection
  const handleLocationSelect = async (location) => {
    const cityName = location.name.split(',')[0].trim();
    setSelectedLocation(location);
    setLocationSearch(location.name);
    
    setFormData(prev => ({
      ...prev,
      city: cityName,
      state: location.state,
      latitude: location.lat.toString(),
      longitude: location.lng.toString(),
      // Ensure environmental fields are cleared for manual entry
      rainfall: "",
      soilMoisture: "",
      waterLevel: "",
      flowRate: ""
    }));
    
    setShowSuggestions(false);
    setErrors(prev => ({ ...prev, location: "" }));
  };

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!selectedLocation) {
      newErrors.location = "Please select a location from the search results";
    }

    if (!formData.rainfall || formData.rainfall < 0) {
      newErrors.rainfall = "Please enter valid rainfall amount (mm)";
    }

    if (!formData.waterLevel || formData.waterLevel < 0) {
      newErrors.waterLevel = "Please enter valid water level (meters)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const payload = {
        city: formData.city,
        state: formData.state,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        rainfall: parseFloat(formData.rainfall),
        soilMoisture: (parseFloat(formData.soilMoisture) || 0.3) * 100, // Convert decimal (0-1) to percentage (0-100)
        waterLevel: parseFloat(formData.waterLevel) * 100, // Convert meters to cm
        flowRate: parseFloat(formData.flowRate) || 0.5, // Default value
        timeframe: parseInt(formData.timeframe)
      };

      await createPrediction(payload);
      navigate("/dashboard");
    } catch (error) {
      console.error("Prediction error:", error);
      setErrors({ submit: "Failed to create prediction. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF3E3] to-orange-50 px-6 py-12">
      <div className="max-w-4xl mx-auto">

        {/* HEADER */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-gray-800 mb-2"> Flood Risk Prediction</h1>
          <p className="text-gray-600">Enter your location and environmental data for accurate flood assessment</p>
        </div>

        {/* FORM CARD */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 border-4 border-orange-300">

          <form onSubmit={handleSubmit} className="space-y-8">

            {/* LOCATION SEARCH SECTION */}
            <div className="bg-orange-50 rounded-2xl p-6 border-2 border-orange-300">
              <h2 className="text-2xl font-bold text-orange-900 mb-4 flex items-center gap-2">
                 Location Information
              </h2>

              {/* Location Search */}
              <div className="mb-6" ref={searchRef}>
                <label className="block text-sm font-semibold text-orange-800 mb-2">
                  Search Location *
                </label>
                <input
                  type="text"
                  value={locationSearch}
                  onChange={handleLocationSearch}
                  placeholder="Type city name (e.g., Guwahati, Kolkata, Patna...)"
                  className="w-full px-4 py-3 border-2 border-orange-300 rounded-xl focus:border-orange-500 focus:outline-none text-gray-800"
                />

                {/* Loading Indicator */}
                {isSearchingLocation && (
                  <p className="text-sm text-orange-600 font-medium mt-2 animate-pulse">Searching locations...</p>
                )}

                {/* Suggestions Dropdown */}
                {showSuggestions && locationSuggestions.length > 0 && !isSearchingLocation && (
                  <div className="mt-2 bg-white border-2 border-orange-300 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                    {locationSuggestions.map((location, index) => (
                      <div
                        key={index}
                        onClick={() => handleLocationSelect(location)}
                        className="px-4 py-3 hover:bg-orange-50 cursor-pointer border-b border-orange-100 last:border-b-0"
                      >
                        <div className="font-semibold text-gray-800">{location.name}</div>
                        <div className="text-sm text-gray-600">State: {location.state}</div>
                      </div>
                    ))}
                  </div>
                )}

                {errors.location && (
                  <p className="text-red-600 text-sm mt-1">{errors.location}</p>
                )}
              </div>

              {/* Selected Location Display */}
              {selectedLocation && (
                <div className="bg-white rounded-xl p-4 border-2 border-green-300">
                  <h3 className="font-semibold text-green-800 mb-2">Selected Location:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-semibold text-gray-700">City:</span> {formData.city}
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700">State:</span> {formData.state}
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700">Latitude:</span> {formData.latitude}
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700">Longitude:</span> {formData.longitude}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ENVIRONMENTAL DATA SECTION */}
            <div className="bg-blue-50 rounded-2xl p-6 border-2 border-blue-300">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-bold text-blue-900 flex items-center gap-2">
                   Environmental Data
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Rainfall */}
                <div>
                  <label className="block text-sm font-semibold text-blue-800 mb-2">
                    Rainfall (mm) *
                  </label>
                  <input
                    type="number"
                    name="rainfall"
                    value={formData.rainfall}
                    onChange={handleChange}
                    placeholder="e.g., 50"
                    min="0"
                    step="0.1"
                    className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:border-blue-500 focus:outline-none"
                    required
                  />
                  {errors.rainfall && (
                    <p className="text-red-600 text-sm mt-1">{errors.rainfall}</p>
                  )}
                  <p className="text-xs text-blue-600 mt-1">Recent rainfall in millimeters</p>
                </div>

                {/* Water Level */}
                <div>
                  <label className="block text-sm font-semibold text-blue-800 mb-2">
                    Water Level (meters) *
                  </label>
                  <input
                    type="number"
                    name="waterLevel"
                    value={formData.waterLevel}
                    onChange={handleChange}
                    placeholder="e.g., 2.5"
                    min="0"
                    step="0.1"
                    className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:border-blue-500 focus:outline-none"
                    required
                  />
                  {errors.waterLevel && (
                    <p className="text-red-600 text-sm mt-1">{errors.waterLevel}</p>
                  )}
                  <p className="text-xs text-blue-600 mt-1">Current water level in meters (will be converted to cm for AI)</p>
                </div>

                {/* Soil Moisture (Optional) */}
                <div>
                  <label className="block text-sm font-semibold text-blue-800 mb-2">
                    Soil Moisture (0-1)
                  </label>
                  <input
                    type="number"
                    name="soilMoisture"
                    value={formData.soilMoisture}
                    onChange={handleChange}
                    placeholder="e.g., 0.3"
                    min="0"
                    max="1"
                    step="0.01"
                    className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  />
                  <p className="text-xs text-blue-600 mt-1"> Soil moisture as decimal (0.0-1.0)</p>
                </div>

                {/* Flow Rate (Optional) */}
                <div>
                  <label className="block text-sm font-semibold text-blue-800 mb-2">
                    Flow Rate (m³/s)
                  </label>
                  <input
                    type="number"
                    name="flowRate"
                    value={formData.flowRate}
                    onChange={handleChange}
                    placeholder="e.g., 0.5"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-3 border-2 border-blue-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  />
                  <p className="text-xs text-blue-600 mt-1"> Water flow rate in cubic meters per second</p>
                </div>
              </div>
            </div>

            {/* TIMEFRAME SECTION */}
            <div className="bg-purple-50 rounded-2xl p-6 border-2 border-purple-300">
              <h2 className="text-2xl font-bold text-purple-900 mb-4 flex items-center gap-2">
                 Prediction Timeframe
              </h2>

              <div>
                <label className="block text-sm font-semibold text-purple-800 mb-2">
                  Forecast Period
                </label>
                <select
                  name="timeframe"
                  value={formData.timeframe}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:border-purple-500 focus:outline-none bg-white"
                >
                  <option value="24">24 Hours</option>
                  <option value="48">48 Hours</option>
                  <option value="72">72 Hours</option>
                  <option value="168">1 Week</option>
                </select>
                <p className="text-xs text-purple-600 mt-1">How far ahead to predict flood risk</p>
              </div>
            </div>

            {/* SUBMIT ERROR */}
            {errors.submit && (
              <div className="bg-red-50 border-2 border-red-300 rounded-xl p-4">
                <p className="text-red-800 font-semibold">{errors.submit}</p>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <div className="text-center pt-6">
              <button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:from-gray-400 disabled:to-gray-500 text-white px-12 py-4 rounded-xl font-bold text-lg shadow-lg transition disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                    Analyzing Flood Risk...
                  </span>
                ) : (
                  " Predict Flood Risk"
                )}
              </button>
            </div>
          </form>

          {/* HELP SECTION */}
          <div className="mt-8 bg-gray-50 rounded-2xl p-6 border-2 border-gray-300">
            <h3 className="font-bold text-gray-800 mb-4"> How to Use This Form</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
              <div>
                <p className="font-semibold mb-2"> Location:</p>
                <p>Search for your city/area. The system will auto-fill coordinates and state.</p>
              </div>
              <div>
                <p className="font-semibold mb-2"> Rainfall:</p>
                <p>Enter recent rainfall in millimeters. Check local weather reports.</p>
              </div>
              <div>
                <p className="font-semibold mb-2"> Water Level:</p>
                <p>Current river/lake water level in meters. Use local monitoring data.</p>
              </div>
              <div>
                <p className="font-semibold mb-2"> Optional Fields:</p>
                <p>Soil moisture and flow rate improve accuracy but aren't required.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
