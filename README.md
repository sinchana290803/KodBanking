# KodBanking

Stateless banking application using JWT authentication and Aiven MySQL.

## Features

- **Register** – New users get initial balance **100,000** and role **Customer**
- **Login** – JWT issued and stored in cookie and in **CJWT** table
- **Check Balance** – Protected route; returns balance from **kodusers** table

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set:

   - `DBurl` – Aiven MySQL URL (with `ssl-mode=REQUIRED`)
   - `DBusername` / `DBpassword` – DB credentials
   - `JWT_SECRET` – Secret for signing JWTs

3. **Create tables**

   ```bash
   npm run init-db
   ```

   This creates:

   - **kodusers** – uid, username, email, password, balance, phone, role (Customer | manager | admin)
   - **CJWT** – tid, token, uid, expiry

4. **Run**

   ```bash
   npm start
   ```

   Open **http://localhost:3000**

## API

| Method | Endpoint     | Description                    |
|--------|--------------|--------------------------------|
| POST   | /api/register | Register (body: username, email, password, phone?) |
| POST   | /api/login    | Login (body: username, password); sets `token` cookie |
| GET    | /api/getBalance | Get balance (requires cookie or Bearer token) |
| POST   | /api/logout   | Clear cookie                    |

## Tech

- **Backend:** Node.js, Express, mysql2, jsonwebtoken, bcryptjs, cookie-parser
- **DB:** Aiven MySQL (SSL)
- **Auth:** JWT in httpOnly cookie; copy stored in CJWT table
