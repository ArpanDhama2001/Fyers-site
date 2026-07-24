# Fyers Web

A full-stack trading dashboard built around the Fyers API. It fetches option chain data, displays market summaries, and stores historical data in MongoDB for analysis.

## Tech Stack

- **Frontend:** React 19 + Vite 6 + Tailwind CSS 4
- **Backend:** Node.js + Express 4 + Mongoose 8
- **Database:** MongoDB
- **Scheduler:** node-cron (periodic data collection & token refresh)
- **Containerization:** Docker + Docker Compose

## Getting Started

### Prerequisites

- Docker Desktop (or Docker Engine + Docker Compose)

### Run the entire stack

```bash
# Clone the repo
git clone https://github.com/yourusername/fyers-web.git
cd fyers-web

# Start all services (backend, frontend, MongoDB)
docker compose up -d --build
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3000
- **MongoDB:** localhost:27017

### Stop all services

```bash
docker compose down
```

## Project Structure

```
fyers-web/
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── components/    # React components (MarketData, SetAccessToken, etc.)
│   │   ├── api/           # Fyers API & backend service wrappers
│   │   └── utils/         # Helpers, enums, token manager
│   ├── Dockerfile
│   └── package.json
├── backend/           # Node.js + Express backend
│   ├── src/
│   │   ├── routes/        # Express route definitions
│   │   ├── controllers/   # Request handlers
│   │   ├── api/           # External API wrappers (Fyers)
│   │   ├── repository/    # Database query logic
│   │   ├── models/        # Mongoose schemas
│   │   └── utils/         # Helpers, enums
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── .env               # Environment variables (not committed)
```

## Configuration

Create a `.env` file in `/backend/.env` with the following:

```env
PORT=3000
MONGODB_URI=mongodb://mongo:27017/fyersdb
ACCESS_TOKEN_EXPIRE_TIME=5
REFRESH_TOKEN_EXPIRE_TIME=72
```

> **Note:** The Fyers API credentials (app ID, secret key) are currently hardcoded in `frontend/src/utils/enums.js` and `backend/src/utils/enums.js`. Move these to environment variables for production use.

## Logs

Application logs are written to files when running via Docker Compose:

```bash
# Backend logs
tail -f logs/backend/backend.log

# Frontend logs
tail -f logs/frontend/frontend.log

# MongoDB logs
cat logs/mongo/mongo.log
```

## Data Persistence

- MongoDB data is persisted to `backend/mongo-data/` via a Docker bind mount.
- **Do not delete** `backend/mongo-data/` if you want to keep your historical trading data.

## Scripts

| Command | Description |
|---------|-------------|
| `docker compose up -d --build` | Build and start all services |
| `docker compose down` | Stop all services |
| `docker logs -f fyers-backend` | View backend logs |
| `docker logs -f fyers-frontend` | View frontend logs |

## License

ISC
