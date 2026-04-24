import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="bg-[#FFF3E3] text-slate-900">

      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100 text-orange-600 font-medium mb-6">
          AI-Powered Flood Prediction
        </span>

        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
          Predict Flood Risk <br /> Save Lives
        </h1>

        <p className="max-w-3xl mx-auto text-lg text-slate-700 mb-10">
          Advanced Graph Neural Network system for accurate flood prediction
          across India. Enter your location data and get instant risk assessment.
        </p>

        <Link
          to="/predict"
          className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg transition"
        >
          Start Prediction →
        </Link>
      </section>

      {/* STATS */}
      <section className="max-w-7xl mx-auto px-6 -mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: "92% Accuracy", desc: "State-of-the-art prediction model" },
          { title: "Real-Time", desc: "Instant analysis and results" },
          { title: "Reliable", desc: "Tested on Indian flood data" },
        ].map((item, i) => (
          <div
            key={i}
            className="bg-[#7A7A7A] text-white rounded-2xl p-8 text-center shadow-md"
          >
            <h3 className="text-xl font-bold">{item.title}</h3>
            <p className="text-sm opacity-90 mt-2">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-6 py-28 text-center">
        <h2 className="text-4xl font-bold mb-3">How It Works</h2>
        <p className="text-slate-600 mb-14">
          Simple 3-step process to get accurate flood predictions
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* STEP 1 */}
          <div className="bg-[#7A7A7A] text-white rounded-2xl p-10 shadow-lg">
            <div className="w-14 h-14 mx-auto mb-6 bg-[#FFF3E3] rounded-xl flex items-center justify-center text-black">
              {/* Location Icon */}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-7 h-7">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M12 21s6-5.686 6-10a6 6 0 10-12 0c0 4.314 6 10 6 10z" />
                <circle cx="12" cy="11" r="2.5" />
              </svg>
            </div>
            <span className="text-orange-400 font-semibold text-sm">STEP 1</span>
            <h3 className="text-xl font-bold mt-2">Enter Location Data</h3>
            <p className="text-sm mt-4 opacity-90">
              Provide location details and environmental conditions like rainfall,
              water level, and soil moisture.
            </p>
          </div>

          {/* STEP 2 */}
          <div className="bg-[#7A7A7A] text-white rounded-2xl p-10 shadow-lg">
            <div className="w-14 h-14 mx-auto mb-6 bg-[#FFF3E3] rounded-xl flex items-center justify-center text-black">
              {/* Brain Icon */}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-7 h-7">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M9.5 3a4.5 4.5 0 00-2.5 8.3A4 4 0 109 18.5h6a4 4 0 002-7.7A4.5 4.5 0 0014.5 3" />
              </svg>
            </div>
            <span className="text-orange-400 font-semibold text-sm">STEP 2</span>
            <h3 className="text-xl font-bold mt-2">AI Analysis</h3>
            <p className="text-sm mt-4 opacity-90">
              Graph Neural Network analyzes spatial patterns, upstream conditions,
              and regional flood history.
            </p>
          </div>

          {/* STEP 3 */}
          <div className="bg-[#7A7A7A] text-white rounded-2xl p-10 shadow-lg">
            <div className="w-14 h-14 mx-auto mb-6 bg-[#FFF3E3] rounded-xl flex items-center justify-center text-black">
              {/* Growth Icon */}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-7 h-7">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M3 17l6-6 4 4 8-8M14 3h7v7" />
              </svg>
            </div>
            <span className="text-orange-400 font-semibold text-sm">STEP 3</span>
            <h3 className="text-xl font-bold mt-2">Get Prediction</h3>
            <p className="text-sm mt-4 opacity-90">
              Receive flood risk assessment with confidence score and safety
              recommendations.
            </p>
          </div>

        </div>
      </section>

      {/* WHAT YOU CAN PREDICT */}
      <section className="bg-[#BDB4AA] py-24">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-3">What You Can Predict</h2>
          <p className="text-slate-700 mb-16">
            Our system analyzes multiple environmental factors
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
            <div className="bg-[#5E5E63] text-white rounded-2xl p-8 shadow">
              <h3 className="font-bold mb-4">Input Data</h3>
              <ul className="space-y-3 text-sm list-disc ml-5">
                <li>Location and geographical coordinates</li>
                <li>Current rainfall measurements</li>
                <li>Soil moisture levels</li>
                <li>Water levels and river flow rates</li>
              </ul>
            </div>

            <div className="bg-[#5E5E63] text-white rounded-2xl p-8 shadow">
              <h3 className="font-bold mb-4">Prediction Output</h3>
              <ul className="space-y-3 text-sm list-disc ml-5">
                <li>Flood risk level (No / Low / High / Critical)</li>
                <li>Prediction confidence score</li>
                <li>Water levels (24-72 hours ahead)</li>
                <li>Safety recommendations</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="border border-orange-300 rounded-3xl p-16 text-center bg-[#FFF0DC]">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Predict Flood Risk?
          </h2>
          <p className="text-slate-700 mb-8">
            Get instant, accurate flood predictions powered by advanced AI
            technology. Protect your community with early warnings.
          </p>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow transition"
          >
            Make Your First Prediction →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="text-center text-sm text-slate-600 pb-10">
        © 2024 FloodPredict AI – Graph Neural Network Based Flood Prediction System
        <br />
        Protecting communities through advanced AI technology
      </footer>
    </div>
  );
}
