import React, { useEffect, useState } from "react";
import api from "../api";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import StatusBadge from "../components/StatusBadge";

export default function AdminDashboard() {
  const [subs, setSubs] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/submissions");
      setSubs(res.data);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = subs.filter(s => (s.name || "").toLowerCase().includes(q.toLowerCase()) || (s.patientIdText || "").toLowerCase().includes(q.toLowerCase()));

  return (
    <motion.div className="app-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold">Admin — Submissions</h3>
        <div className="flex items-center gap-2">
          <input value={q} onChange={(e)=> setQ(e.target.value)} placeholder="Search by name or patient id" className="border px-3 py-2 rounded-lg" />
          <button onClick={load} className="btn-primary">Refresh</button>
        </div>
      </div>

      {loading ? <div className="text-slate-500">Loading...</div> : null}

      <div className="grid gap-3">
        {filtered.map(s => (
          <div key={s._id} className="p-4 border rounded-lg flex justify-between items-center">
            <div>
              <div className="font-semibold">{s.name}</div>
              <div className="text-sm muted">PatientID: {s.patientIdText || "-"}</div>
              <div className="text-sm muted">Uploaded: {new Date(s.createdAt).toLocaleString()}</div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={s.status} />
              <Link to={`/admin/submissions/${s._id}`} className="btn-ghost">Open</Link>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
