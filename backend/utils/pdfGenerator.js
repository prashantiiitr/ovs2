import PDFDocument from 'pdfkit';
import fs from 'fs';

export const createPdfWithImages = ({ outPath, details = {}, originalImagePath, annotatedImagePath, recommendations = [] }) =>
  new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 30 });
      const ws = fs.createWriteStream(outPath);
      doc.pipe(ws);

      doc.fontSize(18).text('OralVis — Dental Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Name: ${details.name || '-'}`);
      doc.text(`Patient ID: ${details.patientId || '-'}`);
      doc.text(`Email: ${details.email || '-'}`);
      doc.moveDown();
      doc.fontSize(13).text('Notes:');
      doc.fontSize(11).text(details.notes || '-', { indent: 10 });
      doc.moveDown();

      if (originalImagePath && fs.existsSync(originalImagePath)) {
        doc.text('Original Image:');
        doc.image(originalImagePath, { fit: [400, 300] });
        doc.moveDown();
      }
      if (annotatedImagePath && fs.existsSync(annotatedImagePath)) {
        doc.text('Annotated Image:');
        doc.image(annotatedImagePath, { fit: [400, 300] });
        doc.moveDown();
      }

      doc.fontSize(13).text('Recommendations:');
      doc.fontSize(11).list(recommendations);
      doc.end();

      ws.on('finish', () => resolve(outPath));
      ws.on('error', reject);
    } catch (err) {
      reject(err);
    }
  });
