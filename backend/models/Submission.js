import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String,
  patientIdText: String,
  email: String,
  notes: String,
  originalImagePath: String,
  annotationJSONPath: String,
  annotatedImagePath: String,
  reportPdfPath: String,
  status: { type: String, enum: ['uploaded', 'annotated', 'reported'], default: 'uploaded' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Submission', submissionSchema);
