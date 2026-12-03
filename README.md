# SafeGuard AI — Construction Site PPE Safety Monitor

A full-stack AI system for detecting PPE (Personal Protective Equipment) violations on construction sites using YOLOv8.

## Features
- 🤖 YOLOv8 PPE Detection (helmets, vests, masks)
- 📷 Image & 🎥 Video support
- 📊 Interactive Dashboard with charts
- 📄 PDF & CSV violation reports
- 🗄️ SQLite database for violation history
- ⚠️ Real-time violation event tracking

## Workflow
```
Image/Video Upload → Preprocessing → YOLOv8 Detection →
Safety Rule Analysis → Violation Events → Database Storage →
Report Generation → Dashboard / PDF / CSV
```

## 🚀 Quick Start (1-Click Launch)

Simply double-click:
```bash
start.bat
```
*(or run `npm start` in the root folder)*

This automatically:
1. Frees ports 8000 and 5173 if previously occupied
2. Starts the FastAPI backend with YOLOv8 on `127.0.0.1:8000`
3. Waits until backend health check passes
4. Starts the Vite frontend on `127.0.0.1:5173`
5. Automatically opens your default web browser to http://127.0.0.1:5173

To stop all services cleanly anytime, double-click:
```bash
stop.bat
```

## Manual Setup

### Backend (Python 3.10+)
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend (Node 18+)
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/detect/upload | Upload image/video for detection |
| GET | /api/sessions/{id} | Get session status & results |
| GET | /api/sessions | List all sessions |
| GET | /api/dashboard/stats | Dashboard statistics |
| GET | /api/reports/{id}/pdf | Download PDF report |
| GET | /api/reports/{id}/csv | Download CSV report |
| DELETE | /api/sessions/{id} | Delete session |

## PPE Classes Detected
- ✅ Hardhat (helmet)
- ✅ Safety Vest (high-vis)
- ✅ Face Mask
- ❌ NO-Hardhat (violation)
- ❌ NO-Safety Vest (violation)  
- ❌ NO-Mask (violation)
