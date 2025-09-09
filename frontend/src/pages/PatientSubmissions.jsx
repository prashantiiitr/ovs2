import React, { useEffect, useState } from "react";
import api from "../api";
import { motion } from "framer-motion";
import StatusBadge from "../components/StatusBadge";

export default function PatientSubmissions() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadMine = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/submissions/mine");
      setList(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadMine(); }, []);

  return (
    <motion.div className="app-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold">My Submissions</h3>
        <button onClick={loadMine} className="btn-ghost">Refresh</button>
      </div>

      {loading ? <div className="text-slate-500">Loading...</div> : null}

      {list.length === 0 ? (
        <div className="text-slate-500">No submissions yet. Upload from the Upload page.</div>
      ) : (
        <div className="card-grid">
          {list.map((s) => (
            <div key={s._id} className="p-4 border rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-sm muted">ID: {s.patientIdText || "-"}</div>
                </div>
                <StatusBadge status={s.status} />
              </div>

              <div className="mt-3">
                <div className="text-sm text-slate-600 mb-2">Uploaded: {new Date(s.createdAt).toLocaleString()}</div>
                <div className="flex gap-2">
                  {s.reportPdfPath ? (
                    <a href={`${import.meta.env.VITE_API_URL}/${s.reportPdfPath}`} className="btn-primary text-sm" target="_blank" rel="noreferrer">Download Report</a>
                  ) : (
                    <div className="text-sm text-slate-500">Report not ready</div>
                  )}
                  <a href={`${import.meta.env.VITE_API_URL}/${s.originalImagePath}`} target="_blank" rel="noreferrer" className="btn-ghost text-sm">View Original</a>
                  {s.annotatedImagePath && <a href={`${import.meta.env.VITE_API_URL}/${s.annotatedImagePath}`} target="_blank" rel="noreferrer" className="btn-ghost text-sm">View Annotated</a>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
