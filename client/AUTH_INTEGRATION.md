# WarmthLink frontend/backend integration

## Configure the frontend

Create `.env.local` in the React project root:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Restart Vite after changing environment variables.

## Live integrations included

- Authentication: registration, login, JWT restore through `/auth/me`, logout and role-protected routes.
- NGO: current NGO inventory, inventory CRUD, request queue, matching/allocation, delivery assignment and NGO analytics derived from live records.
- Community: submit a need request and view only its own requests and related deliveries.
- Volunteer: view assigned deliveries and update delivery milestones.
- Donor: create pledges and view only their own donation history.
- Admin: view platform NGOs, volunteers, requests, inventory, deliveries and donations; verify NGOs/volunteers and requests.

The frontend store no longer reads or writes the old `warmthlink_demo_store_v1` localStorage data. Dashboard collections are fetched from FastAPI and are cleared when the authenticated account changes.

## Start the backend

```powershell
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 5000
```

## Start the frontend

```powershell
npm install
npm run dev
```

Frontend: `http://localhost:3000`  
Swagger: `http://localhost:5000/docs`

## Existing PostgreSQL database

If you already created the earlier WarmthLink schema, execute these SQL files in order in pgAdmin Query Tool or `psql`:

1. `migrations/001_add_user_profile_fields.sql`
2. `migrations/002_dashboard_fields.sql`

For a brand-new database, the current SQLAlchemy models create the updated schema at startup.

## Admin and verification

Public registration cannot create an admin account. From the backend root, run `python -m app.scripts.create_admin` to provision one. NGOs and volunteers start as pending verification. An admin must verify them; NGO inventory creation and volunteer assignment require verified accounts.

## Operational workflow

1. Register an NGO and volunteer account, then create an admin account using the script.
2. Log in as admin and verify the NGO and volunteer.
3. Log in as NGO, add inventory and review verified community requests.
4. Allocate inventory to a verified request. The backend reserves stock and creates a delivery record.
5. From the NGO dashboard, assign the unassigned delivery to a verified volunteer.
6. Log in as that volunteer and update delivery milestones. `Receipt Confirmed` moves reserved stock to distributed stock and fulfils the request when allocated quantity meets the requested quantity.
7. Register as donor, submit pledges and check donation history.

## Known scope limits

- The image picker still provides a local preview only. Cloudinary upload and `/api/uploads/image` are not part of this package; image data URLs are not written to PostgreSQL.
- The backend logout endpoint is stateless. The browser clears its JWT, but immediate server-side token revocation requires a token-session table or denylist.
- The frontend package build could not be run in this environment because dependency installation timed out. Python source compilation succeeded; run `npm install` and `npm run build` locally before merging.
