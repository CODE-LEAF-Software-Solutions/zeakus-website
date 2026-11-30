# Deployment Guide (Vercel + Render)

This repository is structured as a single monorepo matching standard split hosting:
- **`frontend/`** deploys to **Vercel** (static React/Vite app).
- **`backend/`** deploys to **Render** via `render.yaml` (`rootDir: backend`).

---

## 1. Deploy the Frontend to Vercel (Works Immediately Without Backend)

1. Push this monorepo (`frontend/`, `backend/`, `render.yaml`, `.gitignore`, docs) to GitHub.
2. In **Vercel -> Project Settings -> Build and Deployment**:
   - Set **Root Directory** to `frontend`.
   - Framework Preset: **Vite** (`npm run build`, output directory `dist`).
3. Leave `VITE_API_URL` **unset** if you have not deployed the backend yet:
   - The public website works fully with [`frontend/vercel.json`](frontend/vercel.json) SPA routing, security/cache headers, and build-time SEO HTML + `sitemap.xml` + `robots.txt` (`scripts/postbuild-seo.mjs`).
   - Enquiries and Book a Demo emails go directly to **`zeakusinstitution@gmail.com`** via FormSubmit AJAX.
4. **One-time activation:** Submit one test enquiry or demo booking on your live Vercel URL, open `zeakusinstitution@gmail.com`, and click **Activate Form** in the confirmation email from FormSubmit.

*(Optional environment variables in Vercel: `VITE_SITE_URL`, `VITE_CONTACT_EMAIL`, `VITE_LEAD_EMAIL`. Legal pages remain `noindex` until `POLICIES_APPROVED = true` in `frontend/src/data/seo.js`.)*

---

## 2. Deploy the Django Backend to Render (Optional / When Ready)

1. Push the repository including `render.yaml` to GitHub.
2. In Render, click **New -> Blueprint** and connect the repository (`render.yaml` configures `rootDir: backend`, `buildCommand`, `startCommand`, and `/health/`).
3. Set these Render environment variables:
   - `DATABASE_URL`: PostgreSQL connection string (e.g. Neon Postgres with `?sslmode=require`)
   - `DJANGO_ALLOWED_HOSTS`: `<your-service>.onrender.com`
   - `DJANGO_CORS_ALLOWED_ORIGINS`: `https://<your-vercel-app>.vercel.app`
   - `DJANGO_CSRF_TRUSTED_ORIGINS`: `https://<your-vercel-app>.vercel.app`
   - **Email notifications (optional when backend is active):**
     - `EMAIL_HOST=smtp.gmail.com`
     - `EMAIL_PORT=587`
     - `EMAIL_HOST_USER=<your-gmail>`
     - `EMAIL_HOST_PASSWORD=<gmail-app-password>`
     - `ENQUIRY_NOTIFY_EMAILS=zeakusinstitution@gmail.com`
   - **Cloudflare R2 media storage (add later after creating R2 bucket):**
     - `R2_ACCESS_KEY_ID`
     - `R2_SECRET_ACCESS_KEY`
     - `R2_BUCKET_NAME`
     - `R2_ENDPOINT_URL`
     - `R2_PUBLIC_BASE_URL`
4. Open the Render **Shell** tab once and create your CMS login:
   ```bash
   python manage.py createsuperuser
   ```
5. In **Vercel -> Environment Variables**, add `VITE_API_URL=https://<your-service>.onrender.com` and redeploy so `/admin` edits save to the database for all visitors.
