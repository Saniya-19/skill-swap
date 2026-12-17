# Skill Swap

Skill Swap is a MERN app where people teach and learn skills and pay each other in time credits.

This repo currently holds the Phase 1 backend only: an Express API with environment validation, a MongoDB connection, a health check, and centralized error handling. Auth, models, and business logic are not included yet.

## Run the server

You need Node.js 18+ and a running MongoDB instance.

```powershell
cd server
Copy-Item .env.example .env
npm install
npm run dev
```

`npm start` runs the same server without nodemon.

Health check: `GET http://localhost:5000/api/health`

Set `PORT`, `NODE_ENV`, `MONGO_URI`, and `CLIENT_URL` in `server/.env`. The API refuses to start if any of them is missing.
