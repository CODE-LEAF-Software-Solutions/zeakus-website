# Custom CMS & Enquiry Email Guide

## Accessing `/admin`

Open `<site-url>/admin` in your browser:
- **Without `VITE_API_URL` (frontend-only mode):** Creates/uses a local admin account in browser storage and stores CMS edits & media in `localStorage` + IndexedDB. Useful for local previewing or single-browser testing.
- **With `VITE_API_URL` (connected to Django backend):** Signs in against Django JWT (`/api/auth/token/`) using the staff account created via `python manage.py createsuperuser`. All text, image/video slot, course, blog, gallery, alumni, partner, and helpline updates persist in PostgreSQL + media storage and apply to every visitor.

## Enquiry & Demo Booking Email Flow

1. **Without backend (`VITE_API_URL` unset):**
   - Handled in `frontend/src/lib/api.js` via `https://formsubmit.co/ajax/zeakusinstitution@gmail.com`.
   - Covers Book a Demo modal, General Enquiry modal, Contact Us form, Homepage Quick Admissions Connect, and Admissions popup.
   - Change destination address via `VITE_LEAD_EMAIL` or `/admin` -> Site Settings -> Contact Details -> **Enquiry & Demo Notification Email**.

2. **With backend (`VITE_API_URL` set):**
   - Public forms `POST` to `/api/public/demo-bookings/` and `/api/public/enquiries/` (rate-limited at `25/hour` with honeypot protection).
   - Leads are stored in PostgreSQL (`LeadSubmission`), visible/manageable in `/admin` -> **Leads**, and emailed to `ENQUIRY_NOTIFY_EMAILS` when SMTP variables are configured.

## Key API Endpoints (`backend/cms/urls.py`)

- Public bundle: `GET /api/public/cms/`
- Lead submission: `POST /api/public/demo-bookings/`, `POST /api/public/enquiries/`
- Auth: `POST /api/auth/token/`, `POST /api/auth/token/refresh/`, `GET /api/auth/me/`, `POST /api/auth/change-password/`
- Admin CMS: `/api/cms/site-texts/bulk/`, `/api/cms/slots/`, `/api/cms/items/`, `/api/cms/leads/`, `/api/cms/import/`, `/api/cms/reset-all/`
