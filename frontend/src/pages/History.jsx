import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getHistory, deletePrediction } from "../services/api";

function DetailModal({ item, onClose }) {
  if (!item) return null;

  const riskColors = {
    "High": "#dc2626",
    "Moderate": "#eab308",
    "Low": "#16a34a"
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border-4" style={{ borderColor: riskColors[item.risk] }}>
        <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center z-10">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Prediction Details</h2>
            <p className="text-sm text-gray-500">{item.city}, {item.state} • {new Date(item.createdAt).toLocaleString()}</p>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-xl transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-8 space-y-8">
          {/* TOP SUMMARY */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Risk Level</p>
              <p className="text-2xl font-black mt-1" style={{ color: riskColors[item.risk] }}>{item.risk}</p>
            </div>
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Confidence</p>
              <p className="text-2xl font-black mt-1 text-blue-600">{item.confidence}%</p>
            </div>
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Predicted Water</p>
              <p className="text-2xl font-black mt-1 text-purple-600">{item.predictedWaterLevel} cm</p>
            </div>
          </div>

          {/* ANALYSIS NARRATIVE */}
          {item.explanations?.narrative && (
            <div className="p-6 rounded-2xl bg-indigo-50 border-2 border-indigo-100">
              <h3 className="text-lg font-bold text-indigo-900 mb-2 flex items-center gap-2">
                <span>🔍</span> AI Analysis
              </h3>
              <p className="text-indigo-800 leading-relaxed italic">"{item.explanations.narrative}"</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* CONTRIBUTING FACTORS */}
            {item.explanations?.contributions && (
              <div className="space-y-4">
                <h3 className="font-bold text-gray-700 uppercase tracking-widest text-xs">Factor Contributions</h3>
                <div className="space-y-3">
                  {Object.entries(item.explanations.contributions).map(([factor, val]) => (
                    <div key={factor} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="capitalize font-medium text-gray-600">{factor.replace(/([A-Z])/g, ' $1')}</span>
                        <span className="font-bold">{val}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${val}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MODEL COMPONENTS */}
            {item.components && (
              <div className="space-y-4">
                <h3 className="font-bold text-gray-700 uppercase tracking-widest text-xs">Model Consensus</h3>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(item.components).map(([name, val]) => (
                    <div key={name} className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-center">
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{name}</p>
                      <p className="text-lg font-black text-gray-700">{Math.round(val * 100)}%</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* WEATHER CONTEXT */}
          {item.weather && (
            <div className="p-6 rounded-2xl bg-blue-50 border-2 border-blue-100">
              <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                <span>🌤️</span> Real-time Weather Context
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-[10px] font-bold text-blue-400 uppercase">Summary</p>
                  <p className="font-bold text-blue-800">{item.weather.summary}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-blue-400 uppercase">Temperature</p>
                  <p className="font-bold text-blue-800">{item.weather.temp}°C</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-blue-400 uppercase">Rain Forecast</p>
                  <p className="font-bold text-blue-800">{item.weather.rain_forecast} mm</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function History() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrediction, setSelectedPrediction] = useState(null);

  useEffect(() => {
    getHistory()
      .then((res) => {
        setPredictions(res.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleDelete = async (e, id) => {
    e.stopPropagation(); // Don't open modal when deleting
    if (window.confirm("Are you sure you want to delete this prediction history?")) {
      try {
        await deletePrediction(id);
        setPredictions(predictions.filter(p => p._id !== id));
      } catch (err) {
        alert("Failed to delete prediction.");
      }
    }
  };

  /* ---------------- LOADING ---------------- */
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF3E3] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-5xl mb-4">⏳</div>
          <p className="text-lg font-bold text-gray-700">Loading your history...</p>
        </div>
      </div>
    );
  }

  /* ---------------- EMPTY STATE ---------------- */
  if (predictions.length === 0) {
    return (
      <div className="min-h-screen bg-[#FFF3E3] flex items-center justify-center px-6">
        <div className="bg-white/70 backdrop-blur-md rounded-[3rem] p-16 text-center max-w-2xl w-full shadow-2xl border-4 border-white">
          <div className="text-7xl mb-6">🏜️</div>
          <h2 className="text-4xl font-black mb-4 text-gray-800 tracking-tight">No History Yet</h2>
          <p className="text-gray-600 mb-10 text-lg leading-relaxed">
            Your prediction history is empty. Start by assessing your first flood risk scenario.
          </p>

          <Link
            to="/predict"
            className="inline-block bg-gradient-to-r from-orange-500 to-red-600 hover:scale-105 active:scale-95 text-white px-10 py-5 rounded-2xl text-xl font-black shadow-xl transition-all"
          >
            Predict Risk Now →
          </Link>
        </div>
      </div>
    );
  }

  /* ---------------- HISTORY LIST ---------------- */
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF3E3] to-[#FFE8D1] px-6 py-16">
      <div className="max-w-7xl mx-auto">

        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black text-gray-700 t mb-2">History Logs</h1>
            <p className="text-gray-600 text-lg">Detailed breakdown of all your previous AI assessments.</p>
          </div>
          <div className="bg-white px-6 py-4 rounded-2xl shadow-sm border border-gray-100 text-center">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Reports</p>
            <p className="text-3xl font-black text-orange-600">{predictions.length}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {predictions.map((item) => (
            <div
              key={item._id}
              onClick={() => setSelectedPrediction(item)}
              className="group bg-white rounded-[2rem] p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border-2 border-transparent hover:border-orange-200 cursor-pointer relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-50 rounded-full -mr-12 -mt-12 transition-all group-hover:scale-150 duration-700"></div>

              {/* LOCATION */}
              <div className="flex items-start justify-between mb-6 relative z-10">
                <div className="flex items-start gap-4">

                  <div>
                    <h3 className="font-black text-xl text-gray-800 leading-tight">{item.city}</h3>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">{item.state}</p>
                  </div>
                </div>
                <button 
                  onClick={(e) => handleDelete(e, item._id)}
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-red-50 text-gray-300 hover:text-red-500 transition-all text-xl"
                  title="Delete Log"
                >
                  🗑️
                </button>
              </div>

              {/* RISK BADGE */}
              <div className="mb-6 relative z-10">
                <span
                  className={`inline-block px-4 py-1.5 text-xs font-black uppercase tracking-widest rounded-full
                  ${
                    item.risk === "High"
                      ? "bg-red-100 text-red-600"
                      : item.risk === "Moderate"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-green-100 text-green-600"
                  }`}
                >
                  {item.risk} Risk Level
                </span>
              </div>

              {/* DETAILS GRID */}
              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-100 relative z-10">
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Confidence</p>
                  <p className="text-lg font-black text-gray-700">{item.confidence}%</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Water Level</p>
                  <p className="text-lg font-black text-gray-700">{item.predictedWaterLevel} cm</p>
                </div>
              </div>

              {/* DATE */}
              <div className="mt-8 text-[11px] font-bold text-gray-400 flex items-center gap-2 relative z-10">
                <span>🕒</span>
                {new Date(item.createdAt).toLocaleString()}
              </div>
              
              <div className="mt-4 text-orange-500 font-bold text-sm flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                View Full Analysis <span>→</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedPrediction && (
        <DetailModal 
          item={selectedPrediction} 
          onClose={() => setSelectedPrediction(null)} 
        />
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
      `}} />
    </div>
  );
}
