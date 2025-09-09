import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "patient",
  });
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      nav("/");
    } catch (error) {
      setErr(error.response?.data?.error || "Registration failed");
    }
  };

  return (
    <motion.div
      className="bg-white shadow-lg rounded-xl p-8 max-w-md mx-auto"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <h2 className="text-2xl font-bold mb-4 text-blue-600">Create account</h2>
      <form onSubmit={submit} className="space-y-4">
        <input
          required
          placeholder="Full name"
          className="w-full border px-3 py-2 rounded-lg focus:ring focus:ring-blue-200"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          required
          type="email"
          placeholder="Email"
          className="w-full border px-3 py-2 rounded-lg focus:ring focus:ring-blue-200"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          required
          type="password"
          placeholder="Password"
          className="w-full border px-3 py-2 rounded-lg focus:ring focus:ring-blue-200"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <div className="flex gap-3 items-center">
          <label className="text-sm text-gray-600">Role</label>
          <select
            className="border px-3 py-2 rounded-lg"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="patient">Patient</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {err && <p className="text-red-600 text-sm">{err}</p>}

        <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
          Register
        </button>
      </form>
    </motion.div>
  );
}
