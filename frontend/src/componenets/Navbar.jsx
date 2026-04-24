import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const path = location.pathname;

  /* ================= DASHBOARD HEADER ================= */
  if (path === "/dashboard") {
    return (
      <nav className="bg-[#FFF3E3] border-b border-orange-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="text-xl font-bold hover:text-orange-600"
            >
              ←
            </button>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                🔥
              </div>
              <h1 className="font-bold text-lg">Flood Prediction</h1>
            </div>
          </div>

          <Link
            to="/history"
            className="border border-orange-400 text-orange-600 px-5 py-2 rounded-lg text-sm font-semibold hover:bg-orange-100 transition"
          >
            View History
          </Link>
        </div>
      </nav>
    );
  }

  /* ================= HISTORY HEADER ================= */
  if (path === "/history") {
    return (
      <nav className="bg-[#FFF3E3] border-b border-orange-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="text-xl font-bold hover:text-orange-600"
            >
              ←
            </button>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                🔥
              </div>
              <h1 className="font-bold text-lg">Prediction History</h1>
            </div>
          </div>

          <Link
            to="/predict"
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg text-sm font-semibold shadow"
          >
            + New Prediction
          </Link>
        </div>
      </nav>
    );
  }

  /* ================= PREDICT HEADER ================= */
  if (path === "/predict") {
    return (
      <nav className="bg-[#FFF3E3] border-b border-orange-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="text-xl font-bold hover:text-orange-600"
            >
              ←
            </button>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                🔥
              </div>
              <h1 className="font-bold text-lg">Flood Prediction</h1>
            </div>
          </div>

          <Link
            to="/history"
            className="border border-orange-400 text-orange-600 px-5 py-2 rounded-lg text-sm font-semibold hover:bg-orange-100 transition"
          >
            View History
          </Link>
        </div>
      </nav>
    );
  }

  /* ================= DEFAULT HOME NAVBAR ================= */
  return (
    <nav className="bg-[#FFF3E3] border-b border-orange-200">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xl">
            🔥
          </div>
          <div>
            <h1 className="font-bold leading-tight">FloodPredict AI</h1>
            <p className="text-xs text-slate-600">GNN-Powered System</p>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <Link to="/" className="hover:text-orange-600 text-sm font-medium">
            Home
          </Link>
          <Link to="/history" className="hover:text-orange-600 text-sm font-medium">
            History
          </Link>
          <Link
            to="/predict"
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg text-sm font-semibold shadow"
          >
            Predict Now
          </Link>
        </div>
      </div>
    </nav>
  );
}
