// src/pages/About.jsx
export default function About() {
  return (
    <div className="p-10 bg-white min-h-screen">
      <h2 className="text-3xl font-bold mb-4">About This Project</h2>

      <p className="text-gray-700 mb-6">
        This project focuses on predicting floods using a hybrid
        Graph Neural Network (GNN) and GRU model with Explainable AI (XAI).
      </p>

      <h3 className="text-xl font-semibold">Team Members</h3>
      <ul className="list-disc ml-6 mt-2">
        <li>Suraj Mishra</li>
        <li>Priyanshi Gupta</li>
        <li>Sangam Kumar Gupta</li>
        <li>Sumit Dixit</li>
      </ul>

      <p className="mt-4">
        <strong>Guide:</strong> Dr. Padmanabhan P <br />
        <strong>Institute:</strong> GNIOT, Greater Noida
      </p>
    </div>
  );
}
