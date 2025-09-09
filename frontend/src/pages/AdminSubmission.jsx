import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";
import AnnotationCanvas from "../components/AnnotationCanvas";
import { motion } from "framer-motion";

export default function AdminSubmission() {
  const { id } = useParams();
  const [sub, setSub] = useState(null);
  const [initialShapes, setInitialShapes] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const res = await api.get(`/api/submissions/${id}`);
      setSub(res.data);
      if (res.data.annotationJSONPath) {
        try {
          const jsonRes = await fetch(`${import.meta.env.VITE_API_URL}/${res.data.annotationJSONPath}`);
          const shapes = await jsonRes.json();
          setInitialShapes(shapes);
        } catch (e) {
          console.warn("No annotation JSON or failed to fetch");
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleSave = async (blob, shapesJson) => {
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("annotated", blob, "annotated.png");
      if (shapesJson) fd.append("annotationJSON", shapesJson);
      await api.post(`/api/submissions/${id}/annotate`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await load();
      alert("Annotation saved");
    } catch (err) {
      alert(err.response?.data?.error || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePdf = async () => {
    try {
      const res = await api.get(`/api/submissions/${id}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `report-${id}.pdf`;
      a.click();
      await load();
    } catch (err) {
      alert("PDF generation failed");
    }
  };

  if (!sub) return <div>Loading submission...</div>;
  const imageUrl = `${import.meta.env.VITE_API_URL}/${sub.originalImagePath}`;

  return (
    <motion.div
      className="bg-white rounded-xl shadow p-6"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-start gap-6">
        <div>
          <img src={imageUrl} alt="original" className="max-w-sm rounded-md border" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold mb-2">{sub.name}</h3>
          <p className="text-sm text-gray-600 mb-3">Notes: {sub.notes || "-"}</p>

          <AnnotationCanvas imageUrl={imageUrl} initialShapes={initialShapes} onSave={handleSave} />

          <div className="mt-4 flex gap-3">
            <button onClick={handleGeneratePdf} className="bg-green-600 text-white px-4 py-2 rounded-lg">Generate PDF</button>
            <button onClick={load} className="bg-gray-200 px-3 py-2 rounded-lg">Refresh</button>
          </div>

          {loading && <div className="text-sm text-gray-500 mt-2">Saving annotation...</div>}
        </div>
      </div>
    </motion.div>
  );
}
