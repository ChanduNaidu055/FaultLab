# FaultLab — Real-Time Webhook Inspector, API Mock & Chaos-Testing Sandbox (MERN)

FaultLab is a developer-infrastructure MERN application that lets you spin up instant catch-all webhook URLs, inspect live HTTP traffic over WebSockets, inject artificial latency or random HTTP error codes (`429`, `500`, `502`, `503`), and replay historical requests with side-by-side response comparison.

## Folder Structure

```text
faultlab/
├── server/          # Node.js (ESM) + Express 5 + MongoDB + Socket.io
└── client/          # React + Vite (dedicated Component.jsx + Component.css folders)
```

## Quick Start (Local Development)

### 1. Prerequisites
- **Node.js v22.12+ LTS** (check with `node -v`)
- **Free MongoDB Atlas Cluster** (M0 Free Tier at https://cloud.mongodb.com)
  - Create a Database User (avoid special characters like `@` or `#` in the password)
  - Whitelist your IP (or `0.0.0.0/0` for development & Render hosting)
  - Copy your Node.js driver connection string

### 2. Configure Environment Variables
Edit `server/.env` (pre-created from `.env.example`):
```env
PORT=5000
MONGO_URI=mongodb+srv://<USERNAME>:<PASSWORD>@<CLUSTER>.mongodb.net/faultlab?retryWrites=true&w=majority
JWT_SECRET=<run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
CLIENT_URL=http://localhost:5173
```

`client/.env` is already configured for local development:
```env
VITE_API_URL=http://localhost:5000
```

### 3. Install Dependencies & Run

**Terminal 1 — Backend:**
```bash
cd server
npm install
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173**, click **Create Instant Sandbox**, adjust the Chaos sliders, and click **Fire Test Webhook**.

## Free Production Deployment

1. **Database:** MongoDB Atlas (M0 Free Tier) — allow `0.0.0.0/0` in Network Access.
2. **Backend (Render):** Create a Web Service pointing to your GitHub repo:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Env Vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL)
3. **Frontend (Vercel):** Import your GitHub repo:
   - Root Directory: `client`
   - Env Var: `VITE_API_URL` (your Render URL, e.g. `https://faultlab-api.onrender.com`)
   - `client/vercel.json` is already included so React Router refreshes work cleanly.
