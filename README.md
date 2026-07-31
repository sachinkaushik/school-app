# Prathmik Vidyalaya - Management App

A full-stack school management application with React frontend, FastAPI backend, and PostgreSQL database. Fully containerized with Docker Compose.

## Features

- **Home Dashboard** - School stats, image gallery/collection
- **Students Page** - List all students with photo cards
- **Teachers Page** - List all teachers with details
- **Contact Us** - School contact info and inquiry form
- **Admin Panel** (Login protected)
  - Add/update/delete students (name, photo, contact)
  - Add/update/delete teachers (name, photo, contact)
  - Upload/delete school gallery images
  - Generate & download student ID cards (PDF)
  - Create & download student report cards (PDF)
  - View report cards & ID cards in browser
- **SMS System** - Teachers can send messages to students
- **Role-based Access** - Only admin can create/edit/delete data

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS + Lucide Icons
- **Backend**: Python FastAPI + SQLAlchemy + ReportLab (PDF)
- **Database**: PostgreSQL 15
- **Containerization**: Docker Compose (3 services)

## Quick Start

```bash
# Clone and start all services
git clone https://github.com/sachinkaushik/school-app.git
cd school-app
docker compose up --build
```

**Access the app:**
- Frontend: http://localhost:3000
- Backend API docs: http://localhost:8000/docs

**Default Admin Credentials:**
- Username: `admin`
- Password: `school@2024`

(Configurable via environment variables in `docker-compose.yml`)

## Architecture

```
school-app/
├── docker-compose.yml          # Orchestrates all 3 services
├── backend/                    # FastAPI REST API
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py             # App entry point
│       ├── models.py           # SQLAlchemy models
│       ├── schemas.py          # Pydantic validation
│       ├── database.py         # DB connection
│       └── routers/            # API routes
│           ├── auth.py         # Login & token verification
│           ├── students.py     # Student CRUD
│           ├── teachers.py     # Teacher CRUD
│           ├── admin.py        # Gallery & dashboard
│           ├── reports.py      # ID cards & report cards
│           └── sms.py          # SMS messaging
├── frontend/                   # React SPA
│   ├── Dockerfile
│   ├── nginx.conf              # Serves build + proxies API
│   └── src/
│       ├── pages/              # Home, Students, Teachers, Admin, etc.
│       ├── components/         # Navbar
│       └── services/api.js     # Axios API client
└── db/
    └── init.sql                # Schema + seed data
```

## Development (without Docker)

### Backend
```bash
cd backend
pip install -r requirements.txt
export DATABASE_URL=postgresql://school_admin:school_pass_2024@localhost:5432/school_db
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| GET | /api/students/ | List all students |
| GET | /api/teachers/ | List all teachers |
| GET | /api/admin/dashboard | Dashboard stats |
| GET | /api/admin/images | List gallery images |

### Admin Only (requires auth token)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Admin login |
| GET | /api/auth/verify | Verify token |
| POST | /api/students/ | Add student |
| PUT | /api/students/{id} | Update student |
| DELETE | /api/students/{id} | Delete student |
| POST | /api/students/{id}/photo | Upload student photo |
| POST | /api/teachers/ | Add teacher |
| PUT | /api/teachers/{id} | Update teacher |
| DELETE | /api/teachers/{id} | Delete teacher |
| POST | /api/teachers/{id}/photo | Upload teacher photo |
| POST | /api/admin/images/upload | Upload gallery image |
| DELETE | /api/admin/images/{id} | Delete gallery image |
| POST | /api/reports/report-card | Create report card |
| GET | /api/reports/report-card/{student_id} | Get student reports |
| GET | /api/reports/report-card/{id}/pdf | Download report PDF |
| GET | /api/reports/id-card/{id}/pdf | Download ID card PDF |
| POST | /api/sms/send | Send SMS to student |
| GET | /api/sms/logs | View SMS history |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| DATABASE_URL | postgresql://... | PostgreSQL connection string |
| ADMIN_USERNAME | admin | Admin login username |
| ADMIN_PASSWORD | school@2024 | Admin login password |
| SECRET_KEY | change-this-... | Token signing key |
| SMS_API_KEY | - | SMS gateway API key |

## Screenshots

After running `docker compose up --build`, visit http://localhost:3000 to see:
- Home page with school stats and gallery
- Student/Teacher listing pages
- Admin panel with full CRUD, ID card & report card generation
