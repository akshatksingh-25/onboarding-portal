import { Outlet, useNavigate } from "react-router-dom";

export default function Layout() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-gray-900 text-white">
      
      {/* SIDEBAR */}
      <div className="w-64 bg-gray-800 p-5 border-r border-gray-700">
        <h2 className="text-xl mb-6 font-semibold">Onboarding</h2>

        <button
          onClick={() => navigate("/dashboard")}
          className="w-full text-left mb-3 p-2 rounded hover:bg-gray-700"
        >
          📋 Planner Dashboard
        </button>

        {/* FUTURE OPTIONS */}
        <button className="w-full text-left p-2 rounded hover:bg-gray-700">
          🚀 Coming Soon
        </button>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 p-6">
        <Outlet />
      </div>
    </div>
  );
}