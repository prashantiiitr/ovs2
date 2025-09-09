# OralVis Healthcare — Full-Stack MERN App

A full-stack application built as part of the OralVis Healthcare Software Development Internship assignment.  
The system supports **patient uploads, admin annotations, and PDF report generation**.  

---

## ✨ Features
- **Authentication** with JWT (patient & admin roles)
- **Patient**
  - Register / Login
  - Upload teeth image + details
  - View only their own submissions
  - Download generated PDF report when ready
- **Admin**
  - Login
  - View all patient submissions
  - Annotate uploaded images (rect/circle/arrow/freehand)
  - Generate PDF reports (auto-generated after annotation)
- **Reports**
  - Professional PDF including patient details, notes, original + annotated images, and recommendations
- **Storage**
  - All files stored locally under `/uploads/` (S3 integration planned as bonus)

---

## 🏗 Tech Stack
- **Frontend**: React + Vite, TailwindCSS, Framer Motion
- **Backend**: Node.js, Express, Mongoose
- **DB**: MongoDB
- **PDFs**: pdfkit
- **Image upload**: multer

---

## ⚙️ Setup & Installation

### 1. Clone repo
```bash
git clone <your-repo-url>
cd <project-folder>
