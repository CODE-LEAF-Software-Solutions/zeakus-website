# Zeakus Institution — Website & Custom CMS

Monorepo containing the React + Vite frontend (`frontend/`), the Django REST Framework CMS & lead API (`backend/`), and the Render blueprint (`render.yaml`).

## Project Structure

```
zeakus-website/
├── backend/                 # Django REST Framework API, JWT auth, CMS & Leads
│   ├── cms/                 # SiteText, MediaSlot, ContentItem, LeadSubmission models & APIs
│   ├── zeakus_backend/      # Settings (SQLite / Postgres, local media / Cloudflare R2, SMTP)
│   ├── manage.py
│   ├── Procfile
│   ├── requirements.txt
│   └── .env.example
├── frontend/                # React + Vite public site & custom /admin CMS
│   ├── public/
│   ├── src/
│   ├── vercel.json          # SPA routing for Vercel (handles /admin and deep routes)
│   └── .env.example
├── CMS_SETUP.md             # How /admin, leads email, and backend CMS sync work
├── DEPLOYMENT.md            # Step-by-step Vercel + Render (+ Neon Postgres / R2) deploy guide
└── render.yaml              # Render Blueprint (rootDir: backend)
```

## Quick Start (Frontend Standalone)

```powershell
cd frontend
npm install
npm run dev
```

Without a running backend, Enquiries and Book a Demo forms still forward directly via email (`zeakusinstitution@gmail.com`) and save locally in `localStorage`.

See [`VIDEOS_GUIDE.md`](VIDEOS_GUIDE.md) for replacing demo video clips in `/admin`.

## Quick Start (Full Stack: Frontend + Django Backend)

1. Start the Django backend:
   ```powershell
   cd backend
   .\.venv\Scripts\python.exe manage.py migrate
   .\.venv\Scripts\python.exe manage.py createsuperuser
   .\.venv\Scripts\python.exe manage.py runserver 8000
   ```
2. Uncomment `VITE_API_URL=http://localhost:8000` in `frontend/.env.development`, then run:
   ```powershell
   cd frontend
   npm run dev
   ```
