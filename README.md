# SafeGuard AI — Construction Site PPE Safety Monitor & Multimodal RAG Platform

> **AI-Powered Visual Data Analytics and Business Intelligence Platform**  
> [![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](./LICENSE)

---

## Project Overview

**SafeGuard AI** is a full-stack computer vision and multimodal document intelligence platform designed to automate **Personal Protective Equipment (PPE)** compliance monitoring on active construction sites.

Built with **FastAPI**, **React 19**, **Vite**, **SQLite**, **Ultralytics YOLOv8**, and a **LangGraph Multimodal RAG workflow**, SafeGuard AI continuously verifies **5-Point PPE compliance** across uploaded images, recorded videos, and live multi-camera CCTV feeds, while linking live safety violations directly to OSHA CFR 1926 policy manuals and instant PDF/CSV audit reports.

---

## Key Features

- **5-Point OSHA PPE Detection (YOLOv8 + OpenCV)**  
  Detects both compliant gear and missing-PPE violations across:
  - **Hard Hat** (`Hardhat` / `NO-Hardhat` — OSHA 29 CFR 1926.100)
  - **Safety Vest** (`Safety Vest` / `NO-Safety Vest` — ANSI/ISEA 107)
  - **Face Mask** (`Mask` / `NO-Mask` — OSHA 29 CFR 1926.102 / 1926.103)
  - **Work Gloves** (`Gloves` / `NO-Gloves` — OSHA 29 CFR 1926.95)
  - **Safety Boots** (`Safety Boots` / `NO-Boots` — OSHA 29 CFR 1926.96)
- **Command Dashboard & Home Telemetry** (`MainDashboard.jsx`, `Dashboard.jsx`)  
  Real-time Site Safety Index, interactive Daily Site Safety Protocols checklist, Zone A–D telemetry, Violation Monitoring feed with Inspect Evidence modal, and dynamic Recharts visualizations.
- **Image Detection Workstation** (`Detect.jsx`)  
  7 pre-configured jobsite camera streams (`Cam 01`–`Cam 07`) plus drag-and-drop image/video upload with bounding-box overlays and exact *"What is Missing in this Image"* breakdowns.
- **Violation Surveillance & Live CCTV Matrix** (`ViolationDashboard.jsx`, `LiveCCTV.jsx`)  
  Non-repeating evidence gallery with PPE filter pills, resolution workflows, 2×2 multi-camera CCTV matrix (`CAM-01`–`CAM-04`), physical webcam mode on `CAM-04`, digital zoom/pan, and live snapshot AI audits.
- **Reports & SQLite Incident History** (`History.jsx`, `reports.py`, `database.py`)  
  Paginated inspection archive persisted in SQLite (`detection_sessions`, `violation_events`, `detection_summaries`, `users`) with one-click **ReportLab A4 PDF** and **CSV** compliance exports.
- **Enterprise Document Ingestion & Multimodal AI Assistant** (`DocUpload.jsx`, `AiAssistant.jsx`, `langgraph_workflow.py`)  
  PDF/DOCX/TXT/CSV ingestion with SHA-256 verification and Mozilla PDF.js text extraction, paired with a LangGraph pipeline that answers questions directly from extracted PDF pages with clickable verbatim citations or analyzes uploaded construction photos.
- **Authentication & Cryptographic Backups** (`Login.jsx`, `SecurityBackup.jsx`)  
  PBKDF2-SHA512 salted password hashing, role-based access, JSON/CSV auth audit logging, and on-demand snapshot backups.

---

## 9-Stage End-to-End SOP Workflow

```text
1. Image / Video Upload  →  2. Preprocessing (640x640)  →  3. YOLOv8 Detection  →
4. NMS & Bounding Boxes  →  5. 5-Point OSHA Analysis   →  6. Violation Events   →
7. SQLite DB Storage     →  8. Report Generation       →  9. Dashboard / PDF / CSV
```

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, React Router 7, Recharts, Lucide React, Framer Motion, PDF.js (`pdfjs-dist`) |
| **Backend** | FastAPI, Uvicorn, SQLAlchemy, SQLite, ReportLab, AIOFiles |
| **AI & Vision** | Ultralytics YOLOv8 (`ppe_best.pt`, `hardhat_best.pt`, `hansung_ppe.pt`, `ppe_model.pt`, `yolov8n.pt`), OpenCV, PyTorch, NumPy |
| **RAG & Security** | LangGraph StateGraph workflow, Hybrid Vector/Lexical search, SHA-256 integrity hashing, PBKDF2-SHA512 auth |

---

## Quick Start (1-Click Launch on Windows)

Double-click **`start.bat`** (or run `npm start` in the root folder):
1. Frees ports `8000` and `5173` if already occupied.
2. Starts the FastAPI + YOLOv8 backend on `http://127.0.0.1:8000`.
3. Starts the Vite React frontend on `http://127.0.0.1:5173` and opens it in your browser.

To stop all services cleanly, run **`stop.bat`**.

### Manual Setup

```bash
# Backend (Python 3.10+)
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Frontend (Node 18+)
cd frontend
npm install
npm run dev
```

---

## Core API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/detect/upload` | Upload image/video for YOLOv8 PPE detection |
| `GET` | `/api/sessions` / `/api/sessions/{id}` | List sessions or retrieve full session results |
| `GET` | `/api/dashboard/stats` | Site compliance KPIs & 6-day trends |
| `GET` | `/api/reports/{id}/pdf` | Download ReportLab A4 PDF compliance report |
| `GET` | `/api/reports/{id}/csv` | Download CSV compliance audit export |
| `GET` | `/api/cctv/stream/{cam_id}` | Live MJPEG CCTV camera stream |
| `POST` | `/api/documents/upload` | Ingest & index PDF/DOCX/TXT/CSV documents |
| `POST` | `/api/langgraph/query` | Execute Multimodal LangGraph RAG query |
| `POST` | `/api/auth/login` / `/api/auth/register` | User authentication & audit logging |

---

## Project Presentation & Team

- Presentation deck included: [`SafeGuard_AI_Presentation.pptx`](./SafeGuard_AI_Presentation.pptx)
- **Team Members:**
  1. **Chathurya**
  2. **Mamatha**
  3. **Neha Sanjana**
  4. **Mayur**

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.
