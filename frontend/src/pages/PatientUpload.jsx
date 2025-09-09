import React, { useState, useRef } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function PatientUpload() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: user?.name || "",
    patientIdText: "",
    email: user?.email || "",
    notes: "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const inputRef = useRef();

  const onDrop = (f) => {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleFileChange = (e) => onDrop(e.target.files[0]);

  const handleDropArea = (e) => {
    e.preventDefault();
    const dt = e.dataTransfer;
    if (dt.files && dt.files.length) onDrop(dt.files[0]);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return setMsg("Please choose a teeth image to upload.");
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("patientIdText", form.patientIdText);
      fd.append("email", form.email);
      fd.append("notes", form.notes);
      fd.append("image", file);
      const res = await api.post("/api/submissions", fd);
      const submission = res.data.submission;
      const local = JSON.parse(localStorage.getItem("mySubmissions") || "[]");
      local.unshift(submission);
      localStorage.setItem("mySubmissions", JSON.stringify(local));
      setMsg("Upload successful — redirecting to My Reports...");
      setTimeout(() => nav("/patient/submissions"), 800);
    } catch (err) {
      setMsg(err.response?.data?.error || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div className="app-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h3 className="text-xl font-semibold mb-4">Upload Teeth Photo</h3>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border px-3 py-2 rounded-lg" />
          <input placeholder="Patient ID" value={form.patientIdText} onChange={(e) => setForm({ ...form, patientIdText: e.target.value })} className="border px-3 py-2 rounded-lg" />
          <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="border px-3 py-2 rounded-lg" />
        </div>

        <textarea placeholder="Notes / symptoms" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="border px-3 py-2 rounded-lg w-full" />

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropArea}
          className="drop-area flex items-center gap-4"
          style={{ alignItems: "center" }}
          onClick={() => inputRef.current?.click()}
        >
          <div className="flex-1 text-left">
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            <div className="text-sm text-slate-600">{file ? file.name : "Drag & drop an image here, or click to select (jpg/png)"}</div>
            {preview && <div className="mt-3"><img src={preview} alt="preview" className="max-h-48 rounded-md border" /></div>}
          </div>

          <div>
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? "Uploading..." : "Upload"}</button>
          </div>
        </div>

        {msg && <p className="text-sm text-slate-700">{msg}</p>}
      </form>
    </motion.div>
  );
}
