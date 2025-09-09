import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

/* Gentle clinical background (Unsplash) */
const HERO_IMG = "https://images.unsplash.com/photo-1580281657525-5b1c5f7a6b4b?q=80&w=1600&auto=format&fit=crop&ixlib=rb-4.0.3&s=0a5c8f1c2e8e2a2b3b0a5f7d6c4b4eb7";

export default function Home() {
  return (
    <div className="rounded-2xl overflow-hidden">
      <div className="hero-wrapper">
        <div
          className="relative hero-bg"
          style={{
            backgroundImage: `url(${HERO_IMG})`,
          }}
        >
          {/* light overlay for consistent readability */}
          <div className="hero-overlay" />

          <div className="relative z-10 max-w-6xl mx-auto px-6 hero-inner">
            <motion.div initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.45 }}>
              <h1 className="text-3xl md:text-4xl hero-title leading-tight">OralVis — Intelligent Dental Reporting</h1>
              <p className="mt-3 hero-sub max-w-xl">Upload teeth photos, annotate findings and generate professional PDF reports for patients — fast and secure.</p>
              <div className="mt-5 flex gap-3">
                <Link to="/register" className="btn-primary">Get Started</Link>
                <Link to="/login" className="btn-ghost">Sign In</Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div className="feature-card">
          <h4 className="font-semibold text-lg">Patient Upload</h4>
          <p className="muted mt-2">Patients can upload a teeth photo with details quickly via the Upload page.</p>
        </div>

        <div className="feature-card">
          <h4 className="font-semibold text-lg">Admin Annotation</h4>
          <p className="muted mt-2">Admins can annotate images (rect, circle, arrow, freehand) and save an annotated image.</p>
        </div>

        <div className="feature-card">
          <h4 className="font-semibold text-lg">PDF Reports</h4>
          <p className="muted mt-2">Generate structured PDF reports including original & annotated images and recommendations.</p>
        </div>
      </div>
    </div>
  );
}
