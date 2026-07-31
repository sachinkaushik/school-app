# Bright Future School - Management App

A full-stack school management application with React frontend, FastAPI backend, and PostgreSQL database.

## Features

- **Home Dashboard** - School stats, image gallery
- **Students Page** - List all students with cards, photos
- **Teachers Page** - List all teachers with details
- **Admin Panel** - Upload/delete school images, view stats
- **Report Cards** - Create and download student report cards as PDF
- **ID Cards** - Generate student ID cards as PDF
- **SMS System** - Teachers can send SMS to students

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Python FastAPI + SQLAlchemy
- **Database**: PostgreSQL 15
- **Containerization**: Docker Compose

## Quick Start

```bash
# Start all services
docker-compose up --build

# Access the app
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000/docs
```

## Development

### Backend (standalone)
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend (standalone)
```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/students/ | List all students |
| POST | /api/students/ | Add a student |
| PUT | /api/students/{id} | Update a student |
| DELETE | /api/students/{id} | Delete a student |
| GET | /api/teachers/ | List all teachers |
| POST | /api/teachers/ | Add a teacher |
| PUT | /api/teachers/{id} | Update a teacher |
| DELETE | /api/teachers/{id} | Delete a teacher |
| GET | /api/admin/dashboard | Dashboard stats |
| POST | /api/admin/images/upload | Upload school image |
| DELETE | /api/admin/images/{id} | Delete school image |
| POST | /api/reports/report-card | Create report card |
| GET | /api/reports/report-card/{id}/pdf | Download report PDF |
| GET | /api/reports/id-card/{id}/pdf | Download ID card PDF |
| POST | /api/sms/send | Send SMS to student |
| GET | /api/sms/logs | View SMS history |
