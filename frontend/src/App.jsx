import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PatientUpload from "./pages/PatientUpload";
import PatientSubmissions from "./pages/PatientSubmissions";
import AdminDashboard from "./pages/AdminDashboard";
import AdminSubmission from "./pages/AdminSubmission";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Home from "./pages/Home";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/patient/upload"
          element={
            <ProtectedRoute role="patient">
              <PatientUpload />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/submissions"
          element={
            <ProtectedRoute role="patient">
              <PatientSubmissions />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/submissions/:id"
          element={
            <ProtectedRoute role="admin">
              <AdminSubmission />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<div className="app-card text-center"><h3 className="text-lg font-semibold">404 — Page not found</h3><p className="muted mt-2">The page you requested does not exist.</p></div>} />
      </Routes>
    </Layout>
  );
}
