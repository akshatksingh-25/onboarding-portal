import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Layout from "./pages/Layout";
import Dashboard from "./pages/Dashboard";
import TaskDetail from "./pages/TaskDetail";
import Progress from "./pages/Progress";
import OnboardingHome from "./pages/OnboardingHome";

import ProtectedRoute from "./components/ProtectedRoute";
import AuthWrapper from "./components/AuthWrapper";

function App() {
  return (
    <Router>
      <Routes>

        {/* PUBLIC ROUTE */}
        <Route path="/" element={<Login />} />

        {/* PROTECTED ROUTES */}
        <Route
          path="/"
          element={
            <AuthWrapper>
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            </AuthWrapper>
          }
        >
          <Route path="home" element={<OnboardingHome />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="task/:id" element={<TaskDetail />} />
          <Route path="progress" element={<Progress />} />
        </Route>

      </Routes>
    </Router>
  );
}

export default App;