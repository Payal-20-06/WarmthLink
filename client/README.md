# WarmthLink

Winter relief resource coordination platform connecting NGOs, volunteers, donors and communities.

## Technology

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4
- React Router
- Recharts and Lucide React
- FastAPI REST backend
- PostgreSQL database
- JWT authentication and role-based access control

## Integrated modules

- Registration, login, JWT session restore and logout
- NGO dashboard and PostgreSQL-backed inventory CRUD
- Community need requests and admin verification
- Smart matching and transactional resource allocation
- Volunteer assignment and delivery milestone tracking
- Donor pledges and donor-specific donation history
- Admin NGO/volunteer verification and platform analytics

Dashboard data is loaded from the FastAPI API. The old demo store in `localStorage` is no longer used.

## Run the frontend

Prerequisites: Node.js 22+ and npm.

```bash
npm install
```

Create `.env.local`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start Vite:

```bash
npm run dev
```

The frontend runs at `http://localhost:3000`.

## Run the backend

Use the separate `warmthlink-backend` project included with the integration package. Configure its PostgreSQL connection and JWT secret, apply the SQL migrations if upgrading an existing database, then run:

```bash
uvicorn app.main:app --reload --port 5000
```

Swagger documentation is available at `http://localhost:5000/docs`.

## Important setup notes

- Existing databases must run `migrations/001_add_user_profile_fields.sql` and `migrations/002_dashboard_fields.sql` in order.
- Public registration supports NGO, volunteer, donor and community roles. Admin accounts must be provisioned using `python -m app.scripts.create_admin` in the backend.
- NGOs and volunteers start as pending verification. An admin must verify them before NGO inventory management or volunteer assignment.
- Image selection currently supports local previews only; Cloudinary upload is not included in this integration package.
- Run `npm run build` locally after installing dependencies. Dependency installation timed out in the preparation environment, so a frontend production build could not be verified here.
