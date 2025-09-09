import fs from 'fs';
import path from 'path';
import Submission from '../models/Submission.js';
import PDFDocument from 'pdfkit';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ---------------- CREATE SUBMISSION ----------------
export const createSubmission = async (req, res) => {
  try {
    const { name, patientIdText, email, notes } = req.body;
    if (!req.file) return res.status(400).json({ error: 'image required' });

    const submission = await Submission.create({
      patientId: req.user.id,
      name,
      patientIdText,
      email,
      notes,
      originalImagePath: req.file.path,
      status: 'uploaded',
    });

    res.json({ submission });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

// ---------------- LIST ALL (ADMIN) ----------------
export const listSubmissions = async (req, res) => {
  try {
    const subs = await Submission.find().sort({ createdAt: -1 });
    res.json(subs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

// ---------------- LIST MINE (PATIENT) ----------------
export const listMySubmissions = async (req, res) => {
  try {
    const subs = await Submission.find({ patientId: req.user.id }).sort({ createdAt: -1 });
    res.json(subs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

// ---------------- GET SINGLE SUBMISSION ----------------
export const getSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'invalid submission id' });
    }
    const s = await Submission.findById(id);
    if (!s) return res.status(404).json({ error: 'not found' });

    if (String(s.patientId) !== String(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'forbidden' });
    }

    res.json(s);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

// ---------------- UPLOAD ANNOTATION ----------------
export const uploadAnnotation = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'invalid submission id' });
    }

    if (!req.file && !req.body.annotationJSON) {
      return res.status(400).json({ error: 'annotated image or json required' });
    }

    const updates = {};
    if (req.file) updates.annotatedImagePath = req.file.path;
    if (req.body.annotationJSON) {
      const annPath = path.join('uploads', `annotation-${id}.json`);
      fs.writeFileSync(annPath, req.body.annotationJSON);
      updates.annotationJSONPath = annPath;
    }
    updates.status = 'annotated';

    const s = await Submission.findByIdAndUpdate(id, updates, { new: true });
    if (!s) return res.status(404).json({ error: 'not found' });

    // OPTIONAL: Auto-generate PDF right after annotation
    try {
      await generatePdfHelper(s);
    } catch (e) {
      console.warn('Auto PDF generation failed:', e.message);
    }

    res.json(s);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

// ---------------- GENERATE PDF ----------------
export const generatePdf = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'invalid submission id' });
    }

    const s = await Submission.findById(id);
    if (!s) return res.status(404).json({ error: 'not found' });

    if (String(s.patientId) !== String(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'forbidden' });
    }

    const pdfPath = await generatePdfHelper(s);

    // send PDF to client
    return res.download(pdfPath, `report-${s._id}.pdf`);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

// ---------------- HELPER: GENERATE PDF ----------------
async function generatePdfHelper(s) {
  return new Promise((resolve, reject) => {
    try {
      const pdfPath = path.join('uploads', `report-${s._id}.pdf`);
      const doc = new PDFDocument({ margin: 30 });
      const writeStream = fs.createWriteStream(pdfPath);
      doc.pipe(writeStream);

      doc.fontSize(18).text('OralVis — Dental Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Name: ${s.name || '-'}`);
      doc.text(`Patient ID: ${s.patientIdText || '-'}`);
      doc.text(`Email: ${s.email || '-'}`);
      doc.text(`Upload Date: ${s.createdAt.toLocaleString()}`);
      doc.moveDown();
      doc.fontSize(13).text('Notes:');
      doc.fontSize(11).text(s.notes || '-', { indent: 10 });
      doc.moveDown();

      if (s.originalImagePath && fs.existsSync(s.originalImagePath)) {
        doc.fontSize(12).text('Original Image:');
        try { doc.image(path.resolve(s.originalImagePath), { fit: [400, 300] }); } catch (e) {}
        doc.moveDown();
      }

      if (s.annotatedImagePath && fs.existsSync(s.annotatedImagePath)) {
        doc.fontSize(12).text('Annotated Image:');
        try { doc.image(path.resolve(s.annotatedImagePath), { fit: [400, 300] }); } catch (e) {}
        doc.moveDown();
      }

      doc.fontSize(13).text('Treatment Recommendations:', { underline: true });
      doc.fontSize(11).list([
        'Recommendation 1: Scaling / Cleaning',
        'Recommendation 2: Braces / Clear Aligner if malaligned',
        'Recommendation 3: Maintain oral hygiene and schedule follow-up',
      ]);

      doc.end();

      writeStream.on('finish', async () => {
        s.reportPdfPath = pdfPath;
        s.status = 'reported';
        await s.save();
        resolve(pdfPath);
      });
    } catch (err) {
      reject(err);
    }
  });
}
