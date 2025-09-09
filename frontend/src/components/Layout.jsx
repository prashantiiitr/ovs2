import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";

export default function Layout({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-30 border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-600 to-sky-600 flex items-center justify-center text-white font-bold shadow">
              OV
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-800">OralVis</div>
              <div className="text-xs text-slate-500">Dental imaging & reporting</div>
            </div>
          </Link>

          <nav className="flex items-center gap-4">
            {!user && <Link to="/login" className="text-sm text-slate-700">Login</Link>}
            {!user && <Link to="/register" className="text-sm text-slate-700">Register</Link>}

            {user?.role === "patient" && (
              <>
                <Link to="/patient/upload" className="text-sm text-slate-700">Upload</Link>
                <Link to="/patient/submissions" className="text-sm text-slate-700">My Reports</Link>
              </>
            )}
            {user?.role === "admin" && <Link to="/admin/dashboard" className="text-sm text-slate-700">Admin</Link>}

            {user && (
              <button onClick={logout} className="ml-4 btn-ghost">
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>

      <motion.main
        className="flex-1 max-w-6xl mx-auto px-6 py-8"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        {children}
      </motion.main>

      <footer className="bg-gradient-to-r from-teal-50 to-sky-50 border-t py-6 mt-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-slate-600">
          © {new Date().getFullYear()} OralVis Healthcare · Built for demo
        </div>
      </footer>
    </div>
  );
}
