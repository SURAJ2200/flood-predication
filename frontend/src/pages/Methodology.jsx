// src/pages/Methodology.jsx
const steps = [
  {
    title: "Data Collection",
    desc: "Rainfall, river-level, soil moisture, and historical data collected from sensors and APIs."
  },
  {
    title: "Data Preprocessing",
    desc: "Cleaning, normalization, and feature extraction for AI models."
  },
  {
    title: "Graph Construction (GNN)",
    desc: "River basins modeled as graphs to capture spatial dependencies."
  },
  {
    title: "Temporal Modeling (GRU)",
    desc: "GRU captures rainfall and water-level changes over time."
  },
  {
    title: "Spatio-Temporal Fusion",
    desc: "Outputs from GNN and GRU are combined for accurate prediction."
  },
  {
    title: "Explainable AI (XAI)",
    desc: "SHAP and attention methods explain why flood risk is predicted."
  },
  {
    title: "Flood Prediction & Alerts",
    desc: "Final flood risk and confidence score are generated."
  }
];

export default function Methodology() {
  return (
    <div className="p-10 bg-slate-100 min-h-screen">
      <h2 className="text-3xl font-bold text-center mb-10">
        System Methodology
      </h2>

      <div className="max-w-4xl mx-auto space-y-6">
        {steps.map((s, i) => (
          <div key={i} className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-xl font-semibold mb-2">
              {i + 1}. {s.title}
            </h3>
            <p className="text-gray-700">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
