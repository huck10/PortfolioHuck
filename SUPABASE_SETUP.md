# Supabase Integration & Setup Guide

This portfolio connects to **Supabase PostgreSQL**, **Supabase Storage**, and **Supabase Auth** while isolating privileged operations (`SUPABASE_SERVICE_ROLE_KEY`) exclusively on the Express backend (`server.ts`).

---

## 1. Create a Supabase Project

1. Sign in at [supabase.com](https://supabase.com) and click **New Project**.
2. Choose your organization, give the project a name (e.g., `karl-balaton-portfolio`), generate a strong database password, and select a region close to your audience.
3. Wait ~1–2 minutes for PostgreSQL, Auth, and Storage to finish provisioning.
4. Go to **Project Settings → API** and note:
   - **Project URL** (`https://<ref>.supabase.co`)
   - **anon / public key** (safe for browser `VITE_SUPABASE_ANON_KEY`)
   - **service_role key** (secret — **never** expose in browser code or `VITE_` variables)

---

## 2. Configure Environment Variables

Add the following keys to your `.env` file (or AI Studio Secrets / hosting environment):

```env
# Public browser client configuration (safe for Vite client bundle)
VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"

# Server-side configuration (Express server.ts ONLY — never prefix with VITE_)
SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="YOUR_SUPABASE_SERVICE_ROLE_KEY"
```

> **Fallback behavior:** If `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are not yet set, the frontend cleanly serves the migrated local data structure so preview remains functional without crashing. Once configured, it automatically switches to live Supabase queries.

---

## 3. Run SQL Migration & Seed Scripts

Open **Supabase Dashboard → SQL Editor** and execute the migration scripts in exact order:

1. **`supabase/migrations/001_initial_schema.sql`**
   - Creates `admin_users`, `profile`, `projects`, `skills`, `project_skills`, `achievements`, `experience`, `education`, `social_links`, and `contact_submissions`.
   - Adds primary keys, foreign keys, check constraints, indexes, and automatic `updated_at` triggers.
2. **`supabase/migrations/002_rls_and_storage.sql`**
   - Enables Row Level Security (RLS) on every table.
   - Defines `public.is_admin()` (`SECURITY DEFINER`) checking `public.admin_users`.
   - Allows `anon` + `authenticated` visitors to read only `published = true` portfolio rows.
   - Locks `INSERT`, `UPDATE`, `DELETE` mutations strictly to authenticated admins in `admin_users`.
   - Locks `contact_submissions` against all public `anon` reads/writes (only `server.ts` inserts using `service_role` after validation + rate limiting).
   - Provisions all 5 Storage buckets and applies Storage RLS policies.
3. **`supabase/migrations/003_seed_data.sql`**
   - Idempotently seeds Karl Christian Balaton's resume profile, projects, skills, achievements, experience, education, and social links.

---

## 4. Storage Buckets & Asset Validation

`002_rls_and_storage.sql` automatically creates and configures these 5 buckets:

| Bucket ID | Purpose | Allowed Formats | Size Limit |
| :--- | :--- | :--- | :--- |
| `project-thumbnails` | Lead project cover artwork | JPEG, PNG, WebP, AVIF | 5 MB |
| `project-screenshots` | Case study gallery frames | JPEG, PNG, WebP, AVIF | 10 MB |
| `gameplay-videos` | Gameplay & interaction captures | MP4, WebM | 50 MB |
| `achievement-certificates` | Resume PDF & certificates | PDF, JPEG, PNG, WebP | 10 MB |
| `profile-images` | Hero & studio portrait images | JPEG, PNG, WebP, AVIF | 5 MB |

Client helper utilities in `src/lib/storage.ts` (`validateStorageFile`, `uploadStorageAsset`, `deleteStorageAsset`, and `resolveMediaUrl`) validate file extensions, MIME types, and byte limits before uploading, sanitize filenames, and block unsafe URL schemes.

To upload assets from the upcoming admin dashboard:
1. Ensure your admin user is signed in via Supabase Auth.
2. Upload files into the bucket, or store `storage://<bucket>/<object-path>` or the full public URL in `thumbnail_url`, `gallery_images`, `video_url`, `certificate_url`, or `profile_image`.

---

## 5. Create Your Admin Account (For Dashboard & RLS Mutations)

1. In **Supabase Dashboard → Authentication → Users**, invite or create your admin account (e.g., `karlbalaton10@gmail.com`).
2. Copy the new user's **UUID** from the Users table and register them in `public.admin_users`:

```sql
INSERT INTO public.admin_users (user_id, email, role)
VALUES ('YOUR-AUTH-USER-UUID', 'karlbalaton10@gmail.com', 'super_admin')
ON CONFLICT (user_id) DO NOTHING;
```

Only users listed in `public.admin_users` pass `public.is_admin()` inside PostgreSQL RLS policies for table edits and Storage uploads/deletes.

---

## 6. Test Database Connectivity, Storage, and RLS

1. **API Health Check**: Visit `/api/health` in your running app (`npm run dev`). Verify `{ "ok": true, "databasePersistenceReady": true }` when server secrets are configured.
2. **Database Read Check**: Open the browser DevTools Network tab and verify a single parallel batch of Supabase REST `GET` requests (`profile`, `projects`, `skills`, `achievements`, `experience`, `education`, `social_links`) returns `200 OK` without duplicate requests.
3. **Connectivity Utility**: `testDatabaseConnectivity()` in `src/lib/supabase.ts` runs a lightweight `HEAD` query against `projects` and reports latency and connection state.
4. **Contact Form Persistence Test**: Submit a test inquiry in the Contact section, confirm `POST /api/contact` returns `200 OK`, and inspect `public.contact_submissions` in Supabase Table Editor.
5. **RLS Security Verification**:
   - Using the public `anon` key in a browser console or `curl` without auth:
     - `SELECT` on `contact_submissions` must return `0` rows / permission denied.
     - `INSERT` / `UPDATE` / `DELETE` on `projects` or `storage.objects` as `anon` must fail with `401` / `403` RLS violation.
