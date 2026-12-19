# WarmthLink

### Winter Relief Inventory & Resource Coordination Platform

WarmthLink is a platform designed to connect people in need of winter essentials with donors, NGOs, and volunteers. It helps coordinate winter relief resources, manage inventory, track requests, and support last-mile distribution.

## Key Features

- **User Roles:** Separate dashboards for Admins, NGOs, Donors, and Volunteers.
- **Resource Management:** Manage winter essentials and inventory.
- **Community Requests:** Submit and manage requests for winter supplies.
- **Smart Matching:** Help match available resources with community needs.
- **Donation Tracking:** Track donations and donation history.
- **Volunteer Coordination:** Manage assigned tasks and delivery tracking.
- **Admin Dashboard:** Monitor platform activities and manage users.

## Technology Stack

**Frontend**
- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- React Router
- Recharts
- Lucide React

**Backend (Planned)**
- FastAPI
- PostgreSQL

## Project Structure

```text
WarmthLink/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── data/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   │   ├── admin/
│   │   ├── donor/
│   │   ├── ngo/
│   │   └── volunteer/
│   ├── services/
│   ├── types/
│   └── utils/
├── package.json
├── index.html
└── vite.config.ts
```

## Run Locally

### Prerequisites
- Node.js
- npm

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Payal-20-06/WarmthLink.git
```

2. Navigate to the project directory:

```bash
cd WarmthLink
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in your terminal.

## Project Status

The frontend is developed. Backend integration and database connectivity are planned/in progress.

## Important Note

This project uses demonstration data for development. No real NGO partnerships or verified relief distributions are claimed.

## Repository

https://github.com/Payal-20-06/WarmthLink
