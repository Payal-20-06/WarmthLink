# WarmthLink FastAPI + PostgreSQL Backend

FastAPI backend for WarmthLink. Includes PostgreSQL persistence, JWT/RBAC, Cloudinary image uploads, notification APIs with Server-Sent Events, token revocation, and automated API tests.

## Local setup

```powershell
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
```

Create the PostgreSQL database `warmthlink`, copy `.env.example` to `.env`, and set the credentials. Generate a JWT secret with:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

Required settings:

```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/warmthlink
JWT_SECRET=PASTE_GENERATED_SECRET
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
FRONTEND_ORIGINS=http://localhost:3000,http://localhost:5173
```

Cloudinary settings (needed only for image uploads):

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_FOLDER=warmthlink
```

Never commit `.env` or Cloudinary credentials.

## Existing database schema repair

If you already have an older WarmthLink database, run **only** `migrations/004_reconcile_existing_schema.sql` in pgAdmin Query Tool while connected to the `warmthlink` database. This consolidated, idempotent migration adds the current backend's missing columns and supporting tables without dropping or truncating existing records. It also backfills NGO profiles for older NGO accounts.

The earlier migrations `001`–`003` are retained for reference; do not need to run them separately if you run migration `004`.

Before running any migration on important data, take a PostgreSQL backup. For a brand-new database, SQLAlchemy creates the model tables at startup.

## Start API

```powershell
uvicorn app.main:app --reload --port 5000
```

- Health: `http://localhost:5000/health`
- Swagger: `http://localhost:5000/docs`

Create an admin account (public registration cannot create admins):

```powershell
python -m app.scripts.create_admin
```

## New capabilities

### Cloudinary uploads

`POST /api/uploads/image` accepts multipart form field `file`, requires JWT authentication, allows JPEG/PNG/WebP, and enforces a 5 MB limit. Response contains `data.url` and `data.public_id`. The browser should store the returned URL in the related request/donation profile, not Base64 image data.

Frontend helper: `uploadImage(file)` in `src/services/api.ts`.

### Notifications

- `GET /api/notifications` – current user's notifications.
- `GET /api/notifications/stream` – authenticated Server-Sent Events stream. Browser clients should use `fetch()` with the Bearer header (native `EventSource` cannot set Authorization headers).
- `PATCH /api/notifications/{id}/read` – mark one notification read.
- `PATCH /api/notifications/read-all` – mark all current user's notifications read.

Notifications are generated for community request submissions/status changes, NGO and volunteer verification, allocations, delivery assignments/updates, and donation pledges/status updates. The frontend dashboard header includes a notification bell which loads notifications and listens to the SSE stream.

### JWT revocation

Access tokens include a unique `jti`. `POST /api/auth/logout` records the token in `revoked_tokens`; subsequent requests using that token return HTTP 401 even if the token has not expired. The frontend still clears its local token after logout.

Expired revoked-token rows can be periodically removed with:

```sql
DELETE FROM revoked_tokens WHERE expires_at < NOW();
```

## Tests

Tests use an isolated in-memory SQLite database and do not touch the configured PostgreSQL database:

```powershell
pytest -q
```

Coverage includes registration/login, invalid credentials, role authorization, token revocation, notification ownership/read state, and upload authentication/configuration handling. Before production, also run end-to-end tests against a disposable PostgreSQL database and verify Cloudinary with real test credentials.

## Frontend

In the frontend root, create `.env.local`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Then run `npm install`, `npm run lint`, and `npm run build`.
