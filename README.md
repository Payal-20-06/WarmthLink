# WarmthLink

### Winter Relief Inventory & Resource Coordination Platform

WarmthLink is a platform designed to connect people in need of winter essentials with donors, NGOs, and volunteers. It helps coordinate winter relief resources, manage inventory, track requests, and support last-mile distribution.

## Live Demo

[View WarmthLink](https://warmth.amplify.app/)

![WarmthLink homepage](docs/warmthlink-preview.png)

## How It Works

```mermaid
flowchart LR
    A[Community member submits relief request] --> B[NGO reviews and verifies request]
    B --> C[Available resources are matched]
    C --> D[Volunteer receives delivery assignment]
    D --> E[Volunteer delivers essential supplies]
    E --> F[Donation and delivery are recorded]

    G[Inventory stock is updated] --> H{Stock below threshold?}
    H -->|Yes| I[AWS Lambda processes low-stock alert]
    I --> J[NGO dashboard displays alert]
    H -->|No| K[Inventory remains active]
```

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

### Backend
- FastAPI
- PostgreSQL

### AWS and Cloud Deployment
- AWS Amplify for the hosted frontend
- Amazon EC2 for application hosting
- Amazon S3 for bucket storage
- AWS Lambda for low-stock alert processing

## Skills Highlighted

- Full-stack web application development
- React component and dashboard development
- TypeScript and responsive UI implementation
- REST API integration
- Cloud deployment and hosting
- AWS Amplify, EC2, S3, and Lambda integration
- Inventory and resource workflow design
- Community relief coordination and alert automation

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

## AWS Architecture

- **AWS Amplify:** Hosts and serves the React frontend at [warmth.amplify.app](https://warmth.amplify.app/)
- **Amazon EC2:** Hosts the application backend
- **Amazon S3:** Stores application assets and bucket data
- **AWS Lambda:** Processes inventory thresholds and generates low-stock alerts
- **PostgreSQL:** Stores inventory, request, donation, and user data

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

WarmthLink monitors inventory stock levels and displays low-stock alerts using an AWS Lambda workflow.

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

**Note:** These API contracts connect the frontend to the backend and AWS-based alert services.

### Demo and Live Data

The frontend currently supports demo and live alert modes:

- **Demo Mode:** Uses demonstration inventory and alert data.
- **Live Mode:** Fetches alerts from the configured backend API.

## Project Status

- Frontend development: Implemented.
- Low-stock alert frontend: Implemented.
- AWS Amplify frontend hosting: Implemented.
- EC2 backend hosting: Implemented.
- S3 bucket integration: Implemented.
- AWS Lambda low-stock alerts: Implemented.

## Important Note

This project uses demonstration data during development. No real NGO partnerships or verified relief distributions are claimed.

## Repository

[WarmthLink – GitHub](https://github.com/Payal-20-06/WarmthLink)
