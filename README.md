# WarmthLink

### Winter Relief Inventory & Resource Coordination Platform

WarmthLink is a platform designed to connect people in need of winter essentials with donors, NGOs, and volunteers. It helps coordinate winter relief resources, manage inventory, track requests, and support last-mile distribution.

## Live Demo

[View WarmthLink](https://warmth.amplify.app/)

## Key Features

- **User Roles:** Separate dashboards for Admins, NGOs, Donors, and Volunteers.
- **Resource Management:** Manage winter essentials and inventory.
- **Community Requests:** Submit and manage requests for winter supplies.
- **Smart Matching:** Help match available resources with community needs.
- **Donation Tracking:** Track donations and donation history.
- **Volunteer Coordination:** Manage assigned tasks and delivery tracking.
- **Admin Dashboard:** Monitor platform activities and manage users.
- **Low-Stock Inventory Alerts:** Monitor inventory thresholds and display alerts when available stock falls below the minimum required level. The frontend supports integration with an AWS Lambda-based alert workflow.

## Technology Stack

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- React Router
- Recharts
- Lucide React

### Backend (In Progress)
- FastAPI (planned)
- PostgreSQL (planned)
- AWS Lambda (planned for low-stock alert processing)

## Project Structure

```text
WarmthLink/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── donor/
│   │   │   ├── ngo/
│   │   │   └── volunteer/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   ├── index.html
│   └── vite.config.ts
├── .env.example
├── .gitignore
└── README.md
```

## Run Locally

### Prerequisites

- Node.js
- npm
- Git

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Payal-20-06/WarmthLink.git
```

2. Navigate to the frontend directory:

```bash
cd WarmthLink/client
```

3. Install dependencies:

```bash
npm install
```

4. Configure the frontend environment variable by creating a `.env.local` file inside the `client` directory:

```env
VITE_API_BASE_URL=http://localhost:8000
```

5. Start the development server:

```bash
npm run dev
```

6. Open the local URL displayed in your terminal.

## Low-Stock Inventory Alert System

WarmthLink includes a frontend implementation for monitoring inventory stock levels and displaying low-stock alerts.

### Workflow

1. An NGO updates the available inventory stock.
2. The backend checks the available stock against the minimum threshold.
3. If stock falls below the threshold, the backend triggers the AWS Lambda alert workflow.
4. The alert is stored and made available through the backend API.
5. The NGO dashboard and inventory page display the alert.

### Frontend API Integration

| Method | Endpoint | Purpose |
|---|---|---|
| PATCH | `/api/inventory/{itemId}` | Update inventory stock and threshold |
| GET | `/api/alerts/low-stock` | Fetch low-stock alerts |

**Note:** These API contracts are defined in the frontend. Backend implementation and integration are in progress.

### Demo and Live Data

The frontend currently supports demo and live alert modes:

- **Demo Mode:** Uses demonstration inventory and alert data.
- **Live Mode:** Fetches alerts from the configured backend API.

## Project Status

- Frontend development: Implemented.
- Low-stock alert frontend: Implemented.
- Backend development: In progress.
- PostgreSQL database integration: Pending.
- AWS Lambda integration: Pending.
- Full frontend-backend integration: Pending.

## Important Note

This project uses demonstration data during development. No real NGO partnerships or verified relief distributions are claimed.

## Repository

[WarmthLink – GitHub](https://github.com/Payal-20-06/WarmthLink)
