# Vultix 🛡️

> A modern, private savings-goal tracking application designed for a small group of friends. Set goals, log deposits, and monitor unlock dates with zero financial risk.

---

## 📌 Project Overview

- **Stage 1 (Completed):** Backend foundation with Express, CORS, health-check endpoint, and centralized error handling.
- **Stage 2 (Completed):** Database connection (MongoDB Atlas), Mongoose models (`User`, `Goal`, `Transaction`), and secure JWT authentication.
- **Stage 3 (Completed):** Goals and Transactions REST APIs with server-enforced business rules (immutable unlock date, withdrawal locks).
- **Stage 4 (Completed):** Frontend setup (React + Vite + Tailwind CSS, routing, AuthContext, and API client).
- **Stage 5 (Completed):** Dashboard, landing page, authentication pages, and responsive UI.
- **Stage 6 (Completed):** Goal management, transaction ledger, and simulated withdrawals.

---

## 🚀 Getting Started

### 1. Install Backend Dependencies
Run from the project root:
```bash
npm run install:server
```
*(Or navigate into `server` and run `npm install`)*

### 2. Configure Environment Variables
Inside the `server/` directory, copy `.env.example` to `.env`:
```bash
cp server/.env.example server/.env
```
*(On Windows PowerShell: `Copy-Item server/.env.example server/.env`)*

### 3. Start the Development Server
```bash
npm run server
```
*(Or inside the `server/` directory: `npm run dev`)*

The server will start at:
```text
http://localhost:5000
```

### 4. Test the API Endpoints

- **API Welcome:** `GET http://localhost:5000/`
- **Health Check (with DB status):** `GET http://localhost:5000/api/health`
- **Register User:** `POST http://localhost:5000/api/auth/register`
- **Login User:** `POST http://localhost:5000/api/auth/login`
- **Current User Profile:** `GET http://localhost:5000/api/auth/me` *(Bearer token)*
- **Update Profile:** `PUT http://localhost:5000/api/auth/me` *(Bearer token)*
- **Create / List Goals:** `POST` / `GET http://localhost:5000/api/goals` *(Bearer token)*
- **Get / Update / Delete Goal:** `GET` / `PATCH` / `DELETE http://localhost:5000/api/goals/:id` *(Bearer token)*
- **Deposit to Goal:** `POST http://localhost:5000/api/goals/:id/deposit` *(Bearer token)*
- **Withdraw from Goal:** `POST http://localhost:5000/api/goals/:id/withdraw` *(Bearer token, unlocked only)*
- **Goal / User Transactions:** `GET http://localhost:5000/api/goals/:id/transactions` & `GET http://localhost:5000/api/transactions` *(Bearer token)*
- **404 Handling Test:** `GET http://localhost:5000/api/non-existent-route`

### 5. Frontend Setup & Development Server
Install frontend dependencies and start Vite from the project root:
```bash
npm run install:client
npm run client
```
The frontend will start at `http://localhost:5173` and proxy `/api/*` requests to `http://localhost:5000`.
