import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

// Flood Safety Information
const FLOOD_SAFETY_GUIDE = {
  "High": {
    color: "red",
    icon: "🚨",
    severity: "CRITICAL",
    description: "Immediate flood risk detected. Take emergency action NOW.",
    actions: [
      { title: "Evacuate Immediately", details: "Leave the area for higher ground without delay" },
      { title: "Alert Neighbors", details: "Warn family, friends, and neighbors about the danger" },
      { title: "Move to Upper Floors", details: "Go to upper stories or roofs if evacuation not possible" },
      { title: "Turn Off Utilities", details: "Switch off gas, electricity to prevent fires/explosions" },
      { title: "Call Emergency Services", details: "Contact 112 (India) or local emergency number" }
    ],
    doNots: [
      "Do NOT drive through flooded roads",
      "Do NOT touch electrical equipment or fallen wires",
      "Do NOT use elevators if building is flooded",
      "Do NOT attempt to rescue others alone",
      "Do NOT stay in weak structures"
    ],
    supplies: [
      "Emergency kit with first aid supplies",
      "Drinking water and food for 24-48 hours",
      "Medications and medical documents",
      "Important documents in waterproof bags",
      "Flashlights and extra batteries",
      "Portable radio/phone charger"
    ]
  },
  "Moderate": {
    color: "yellow",
    icon: "⚠️",
    severity: "WARNING",
    description: "Flood risk is elevated. Stay alert and prepare protective measures.",
    actions: [
      { title: "Prepare Evacuation Plan", details: "Know your evacuation routes and assembly points" },
      { title: "Stock Emergency Supplies", details: "Gather water, food, medications, and first aid kit" },
      { title: "Monitor Weather Updates", details: "Stay tuned to local news and weather alerts" },
      { title: "Secure Valuable Items", details: "Move important documents and valuables to safe places" },
      { title: "Keep Vehicle Tank Full", details: "Ensure you can evacuate with a full fuel tank" }
    ],
    doNots: [
      "Do NOT ignore weather warnings",
      "Do NOT park near drainage channels",
      "Do NOT delay preparation",
      "Do NOT assume it won't happen to you",
      "Do NOT overestimate rescue capabilities"
    ],
    supplies: [
      "At least 1 liter water per person per day",
      "Non-perishable food for 3-5 days",
      "First aid kit and medications",
      "Copies of important documents",
      "Torch with extra batteries",
      "Portable charging banks"
    ]
  },
  "Low": {
    color: "green",
    icon: "✅",
    severity: "NORMAL",
    description: "Current flood risk is minimal. Maintain regular safety practices.",
    actions: [
      { title: "Regular Monitoring", details: "Continue monitoring weather and water levels" },
      { title: "Maintain Drainage", details: "Keep drains and gutters clear for proper water flow" },
      { title: "Community Awareness", details: "Share flood safety information with neighbors" },
      { title: "Emergency Planning", details: "Develop and practice evacuation plans" },
      { title: "Property Maintenance", details: "Ensure structural integrity of buildings" }
    ],
    doNots: [
      "Do NOT neglect regular monitoring",
      "Do NOT ignore weather forecasts",
      "Do NOT ignore drainage maintenance",
      "Do NOT delay evacuation preparations",
      "Do NOT underestimate potential risks"
    ],
    supplies: [
      "Basic first aid kit",
      "Emergency contact list",
      "Important documents storage",
      "Reliable communication devices",
      "Light source and batteries",
      "Emergency fund set aside"
    ]
  }
};

function RiskCard({ label, value, color = "text-gray-700" }) {
  return (
    <div className="bg-white rounded-xl p-4 border-l-4" style={{ borderColor: color }}>
      <p className="text-xs font-semibold text-gray-600 uppercase">{label}</p>
      <p className="text-2xl font-bold mt-1" style={{ color }}>{value}</p>
    </div>
  );
}

function SafetySection({ title, items, bgColor }) {
  return (
    <div className={`bg-${bgColor}-50 rounded-xl p-6 border-2 border-${bgColor}-300`}>
      <h4 className={`font-bold text-${bgColor}-900 mb-4`}>{title}</h4>
      <ul className="space-y-2">
        {items.map((item, idx) => (
          <li key={idx} className={`flex gap-2 text-sm text-${bgColor}-800`}>
            <span className="font-bold">→</span>
            <span>{typeof item === "string" ? item : item.title + ": " + item.details}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Dashboard() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [safetyGuide, setSafetyGuide] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/predictions/latest")
      .then(res => res.json())
      .then(data => {
        setPrediction(data);
        setSafetyGuide(FLOOD_SAFETY_GUIDE[data.risk] || FLOOD_SAFETY_GUIDE["Low"]);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FFF3E3] to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-5xl mb-4">⏳</div>
          <p className="text-gray-700 font-semibold">Loading prediction...</p>
        </div>
      </div>
    );
  }

  if (!prediction) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FFF3E3] to-orange-50 flex items-center justify-center px-6">
        <div className="bg-white border-4 border-orange-300 rounded-3xl p-12 text-center max-w-4xl shadow-2xl">
          <h2 className="text-4xl font-bold mb-4 text-gray-800">
            🌊 Ready to Predict Flood Risk?
          </h2>
          <p className="text-gray-700 mb-8 text-lg">
            Start by entering your location and environmental data to get accurate flood predictions and safety recommendations.
          </p>
          <Link
            to="/predict"
            className="inline-block bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg transition"
          >
            Make Your First Prediction →
          </Link>
        </div>
      </div>
    );
  }

  const riskColors = {
    "High": "#dc2626",
    "Moderate": "#eab308",
    "Low": "#16a34a"
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF3E3] to-orange-50 px-6 py-12">
      <div className="max-w-6xl mx-auto">

        {/* HEADER */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-gray-800 mb-2"> Flood Risk Assessment</h1>
          <p className="text-gray-600">Complete analysis with safety recommendations</p>
        </div>

        {/* MAIN RESULTS CARD */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mb-10 border-4" style={{ borderColor: riskColors[prediction.risk] }}>
          <div className="bg-gradient-to-r p-8" style={{
            backgroundImage: `linear-gradient(135deg, ${riskColors[prediction.risk]}dd, ${riskColors[prediction.risk]}99)`
          }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-white text-sm font-semibold opacity-90">FLOOD RISK LEVEL</p>
                <h2 className="text-5xl font-bold text-white mt-2">{prediction.risk}</h2>
              </div>
              <div className="text-7xl">{safetyGuide?.icon}</div>
            </div>
            <p className="text-white text-lg font-semibold">{safetyGuide?.description}</p>
          </div>

          {/* PREDICTION DETAILS */}
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <RiskCard label="Location" value={`${prediction.city}${prediction.state ? `, ${prediction.state}` : ''}`} color="#1f2937" />
              <RiskCard
                label="Confidence"
                value={`${Math.round(prediction.confidence || 0)}%`}
                color="#3b82f6"
              />
              <RiskCard
                label="Predicted Water Level"
                value={`${Math.round(prediction.predictedWaterLevel || 0)}cm`}
                color="#8b5cf6"
              />
              <RiskCard
                label="Risk Status"
                value={prediction.risk}
                color={riskColors[prediction.risk]}
              />
            </div>

            {/* WEATHER INFO */}
            {prediction.weather && (
              <div className="bg-blue-50 rounded-xl p-6 mb-8 border-2 border-blue-300">
                <h3 className="font-bold text-blue-900 mb-4 text-lg"> Real-Time Weather</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-xs font-semibold text-blue-600 uppercase">Condition</p>
                    <p className="text-lg font-bold text-gray-800 mt-1">{prediction.weather.summary}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-xs font-semibold text-blue-600 uppercase">Temperature</p>
                    <p className="text-lg font-bold text-gray-800 mt-1">{Math.round(prediction.weather.temp || 0)}°C</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-xs font-semibold text-blue-600 uppercase">Rain Forecast</p>
                    <p className="text-lg font-bold text-gray-800 mt-1">{Math.round(prediction.weather.rain_forecast || 0)}mm</p>
                  </div>
                </div>
              </div>
            )}

            {/* PREDICTION COMPONENTS */}
            {prediction.components && (
              <div className="bg-purple-50 rounded-xl p-6 mb-8 border-2 border-purple-300">
                <h3 className="font-bold text-purple-900 mb-4 text-lg"> Prediction Analysis</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-xs font-semibold text-purple-600 uppercase">Model Score</p>
                    <p className="text-2xl font-bold text-purple-900 mt-2">{Math.round(prediction.components.model * 100) || 0}%</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-xs font-semibold text-purple-600 uppercase">Statistical</p>
                    <p className="text-2xl font-bold text-purple-900 mt-2">{Math.round(prediction.components.statistical * 100) || 0}%</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-xs font-semibold text-purple-600 uppercase">Heuristic</p>
                    <p className="text-2xl font-bold text-purple-900 mt-2">{Math.round(prediction.components.heuristic * 100) || 0}%</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-xs font-semibold text-purple-600 uppercase">Weather</p>
                    <p className="text-2xl font-bold text-purple-900 mt-2">{Math.round(prediction.components.weather * 100) || 0}%</p>
                  </div>
                </div>
              </div>
            )}

            {/* XAI EXPLANATION */}
            {prediction.explanations && (
              <div className="bg-indigo-50 rounded-xl p-6 mb-8 border-2 border-indigo-300">
                <h3 className="font-bold text-indigo-900 mb-4 text-lg"> Why This Risk Level?</h3>

                {/* Contributing Factors */}
                {prediction.explanations.contributions && (
                  <div className="mb-6">
                    <p className="text-sm font-semibold text-indigo-800 mb-3">Factor Contributions:</p>
                    <div className="space-y-2">
                      {Object.entries(prediction.explanations.contributions).map(([factor, value]) => (
                        <div key={factor}>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-semibold text-indigo-900 capitalize">{factor}</span>
                            <span className="text-sm font-bold text-indigo-900">{Math.round(value * 10) / 10}%</span>
                          </div>
                          <div className="w-full bg-indigo-200 rounded-full h-2.5">
                            <div
                              className="bg-indigo-600 h-2.5 rounded-full transition-all"
                              style={{ width: `${value * 0.8}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Narrative */}
                {prediction.explanations.narrative && (
                  <div className="bg-white rounded-lg p-4 border-l-4 border-indigo-600">
                    <p className="text-indigo-900 text-sm">{prediction.explanations.narrative}</p>
                  </div>
                )}

                {/* Detailed Factors */}
                {prediction.explanations.detailed_factors && prediction.explanations.detailed_factors.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-semibold text-indigo-800 mb-2">Key Factors:</p>
                    <ul className="space-y-1">
                      {prediction.explanations.detailed_factors.slice(0, 4).map((factor, idx) => (
                        <li key={idx} className="text-sm text-indigo-800 flex gap-2">
                          <span className="font-bold">•</span>
                          <span>{factor}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* FLOOD SAFETY GUIDE */}
        {safetyGuide && (
          <div className="space-y-8 mb-10">

            {/* IMMEDIATE ACTIONS */}
            <div className={`bg-${safetyGuide.color}-50 rounded-3xl p-8 border-4 border-${safetyGuide.color}-300`}>
              <h2 className={`text-2xl font-bold text-${safetyGuide.color}-900 mb-6 flex items-center gap-3`}>
                {safetyGuide.icon} What You Should Do
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {safetyGuide.actions.map((action, idx) => (
                  <div key={idx} className={`bg-${safetyGuide.color}-100 rounded-xl p-4 border-l-4 border-${safetyGuide.color}-500`}>
                    <p className={`font-bold text-${safetyGuide.color}-900 mb-1`}>{idx + 1}. {action.title}</p>
                    <p className={`text-sm text-${safetyGuide.color}-800`}>{action.details}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* DO'S AND DON'TS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-green-50 rounded-2xl p-6 border-2 border-green-300">
                <h3 className="font-bold text-green-900 mb-4 text-lg">✅ DO's</h3>
                <ul className="space-y-2">
                  {["Store emergency supplies", "Keep important documents safe", "Monitor weather alerts", "Practice evacuation drills", "Stay informed and alert"].map((item, idx) => (
                    <li key={idx} className="flex gap-2 text-green-800">
                      <span className="font-bold">✓</span>
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-red-50 rounded-2xl p-6 border-2 border-red-300">
                <h3 className="font-bold text-red-900 mb-4 text-lg">❌ DON'Ts</h3>
                <ul className="space-y-2">
                  {safetyGuide.doNots.map((item, idx) => (
                    <li key={idx} className="flex gap-2 text-red-800">
                      <span className="font-bold">✗</span>
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* EMERGENCY SUPPLIES */}
            <div className="bg-orange-50 rounded-2xl p-8 border-2 border-orange-300">
              <h3 className="font-bold text-orange-900 mb-4 text-lg"> Emergency Supply Checklist</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {safetyGuide.supplies.map((item, idx) => (
                  <div key={idx} className="flex gap-2 text-orange-800">
                    <span className="font-bold">□</span>
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* EMERGENCY CONTACTS */}
            <div className="bg-blue-50 rounded-2xl p-8 border-2 border-blue-300">
              <h3 className="font-bold text-blue-900 mb-4 text-lg">📞 Emergency Contacts</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-4">
                  <p className="text-xs font-semibold text-blue-600 uppercase">Emergency</p>
                  <p className="text-2xl font-bold text-blue-900 mt-1">112</p>
                </div>
                <div className="bg-white rounded-xl p-4">
                  <p className="text-xs font-semibold text-blue-600 uppercase">Disaster Relief</p>
                  <p className="text-2xl font-bold text-blue-900 mt-1">1070</p>
                </div>
                <div className="bg-white rounded-xl p-4">
                  <p className="text-xs font-semibold text-blue-600 uppercase">Police</p>
                  <p className="text-2xl font-bold text-blue-900 mt-1">100</p>
                </div>
                <div className="bg-white rounded-xl p-4">
                  <p className="text-xs font-semibold text-blue-600 uppercase">Fire Brigade</p>
                  <p className="text-2xl font-bold text-blue-900 mt-1">101</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ACTION BUTTONS */}
        <div className="flex gap-4 justify-center mb-10">
          <Link
            to="/predict"
            className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg transition"
          >
            📊 New Prediction
          </Link>
          <Link
            to="/history"
            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg transition"
          >
            📋 Prediction History
          </Link>
        </div>
      </div>
    </div>
  );
}
