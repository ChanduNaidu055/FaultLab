# FaultLab

A real-time webhook inspector and chaos-testing sandbox built with the MERN stack. Spin up a catch-all HTTP endpoint in one click, watch incoming traffic stream live over WebSockets, inject artificial lag or random server errors, and replay past requests to compare responses side by side.

**Live App:** https://faultlab-app.onrender.com  
**Backend API:** https://faultlab-api.onrender.com  
**Health Check:** https://faultlab-api.onrender.com/api/health

> **Note:** Hosted on Render's free tier, so the backend spins down after 15 minutes of inactivity. The first request can take 30–50 seconds to wake the server up; everything runs instantaneously after that.

---

## Why I built this

Most apps work fine when every API returns `200 OK` in 100ms. Things break in production when a payment gateway lags for 3 seconds, a webhook fires an unexpected JSON shape, or an upstream service starts throwing `503` and `429` errors.

You can't ask Razorpay, Stripe, or GitHub to deliberately take their servers down for ten minutes just so you can test your retry logic or frontend error states. FaultLab fills that gap—it gives you a live endpoint you control completely, so you can inspect real payloads and force realistic failures before shipping.

## Who is this for?

- **Backend & Full-Stack Developers** debugging webhooks from GitHub, Stripe, Razorpay, or Twilio without digging through blind server logs.
- **Frontend Developers** verifying loading spinners, timeouts, and error boundaries by adding artificial delay or failure rates to mock API calls.
- **QA & Integration Testers** replaying failed payloads against staging or local builds to confirm bug fixes without triggering real transactions again.

## Key Features

- **Instant Catch-All Endpoints:** Creates a unique URL (`/hook/:slug/*`) that accepts any HTTP method (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) and nested sub-paths.
- **Live Traffic Feed:** Streams incoming headers, query params, JSON payloads, status codes, and response times to the browser via Socket.io with zero page refreshes.
- **Chaos Controls:** Per-sandbox sliders to inject artificial latency (`0–5000ms`), probabilistic failures (`0–100%` returning `429`, `500`, `502`, or `503`), and custom JSON success responses.
- **Time-Travel Replay & Diff:** Pick any logged request, edit its method, target URL, or JSON body, fire it again, and compare the original vs. replayed response side by side.
- **Auto-Expiring vs. Saved Sandboxes:** Anonymous sandboxes automatically clean themselves up after 24 hours using MongoDB native TTL indexes. Signed-in users get permanent sandboxes.
- **Built-In Test Event Firer:** One-click sample webhook generator inside the workspace so anyone can try the chaos controls and live stream without opening Postman.

## How to use it

1. Open [FaultLab](https://faultlab-app.onrender.com) and click **Create Instant Sandbox**.
2. Copy your generated **Live Endpoint URL** (`https://faultlab-api.onrender.com/hook/<slug>`).
3. Send traffic to it in any of three ways:
   - Click **Fire Test Webhook** in the top bar for an instant demo.
   - Send a request from Postman or `curl` to `/hook/<slug>/any-path`.
   - Paste the URL into **GitHub Repo → Settings → Webhooks** (Content type: `application/json`) and push a commit to see real webhook payloads arrive live.
4. Adjust the **Chaos Controls** on the left panel (for example, `1500ms` latency + `50%` failure rate on `503`), click **Apply Chaos Rules**, and trigger a few more requests to watch how your client handles degraded responses.
5. Select any captured request and click **Replay & Diff** to modify the payload and test it against another endpoint.

## Tech Stack

- **Frontend:** React 19, Vite, React Router, Socket.io Client, Axios, Lucide Icons, modular vanilla CSS
- **Backend:** Node.js (ESM), Express 5, Socket.io, Mongoose, JWT + bcryptjs, Helmet, `express-rate-limit`, `nanoid`
- **Database:** MongoDB Atlas (flexible `Mixed` schemas for arbitrary JSON payloads, TTL indexes for auto-expiry, Aggregation Pipelines for live metrics)

## Project Structure

```text
faultlab/
├── server/
│   ├── config/          # MongoDB Atlas connection
│   ├── controllers/     # Auth, sandbox CRUD, hook capture & chaos, replay logic
│   ├── middleware/      # Optional JWT auth guard
│   ├── models/          # User, Sandbox (TTL + chaos rules), RequestLog
│   ├── routes/          # Express 5 route definitions (/api/* and /hook/:slug/*)
│   └── server.js        # HTTP server + Express + Socket.io room manager
│
└── client/
    └── src/
        ├── components/  # Navbar, ChaosControls, RequestFeed, RequestInspector, TestFirer
        ├── pages/       # Home, Auth (Login/Register), SandboxWorkspace, ReplayLab
        ├── services/    # Axios client & Socket.io instance
        └── styles/      # Global CSS variables & base theme
```

## Running Locally

### Prerequisites
- Node.js `v22.12+`
- A free [MongoDB Atlas](https://cloud.mongodb.com) cluster

### 1. Clone & configure environment variables

```bash
git clone [https://github.com/](https://github.com/)<your-username>/faultlab.git
cd faultlab
```

Create or update `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/faultlab?retryWrites=true&w=majority
JWT_SECRET=<any-64-char-random-hex-string>
CLIENT_URL=http://localhost:5173
```

Create or update `client/.env`:

```env
VITE_API_URL=http://localhost:5000
```

### 2. Start both servers

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm install
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm install
npm run dev
```

## Deployment Setup

Both services run on **Render** connected to **MongoDB Atlas** (`0.0.0.0/0` whitelisted in Network Access):

- **Backend (Render Web Service):** Root directory `server` | Build `npm install` | Start `npm start` | Env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL=https://faultlab-app.onrender.com`
- **Frontend (Render Static Site):** Root directory `client` | Build `npm install && npm run build` | Publish directory `dist` | Env var: `VITE_API_URL=https://faultlab-api.onrender.com` | Rewrite rule: `/*` → `/index.html`
