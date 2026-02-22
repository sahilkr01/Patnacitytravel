# Patna City Cab Service Website

Full-stack travel services website for cab bookings in Patna, built with:

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js + Express
- Database: MySQL
- Admin Panel: Login authentication + dashboard + booking status management

## Project Structure

```text
ayyu/
  frontend/
    index.html
    admin/
      login.html
      dashboard.html
    assets/
      css/
      js/
  backend/
    src/
    database/schema.sql
    package.json
    .env.example
```

## Backend Setup

1. Create database credentials in MySQL.
2. Go to backend folder:

```bash
cd backend
```

3. Install dependencies:

```bash
npm install
```

4. Create `.env` file from `.env.example`:

```bash
copy .env.example .env
```

5. Update `.env` with your MySQL credentials.
6. Start backend:

```bash
npm run dev
```

Backend runs at `http://localhost:5600`.

## Frontend Setup

1. Open `frontend` with a static server.
2. If you use VS Code Live Server, run `frontend/index.html` on `http://127.0.0.1:5500`.
3. Ensure `frontend/assets/js/config.js` has correct backend URL.

## Admin Login

- URL: `frontend/admin/login.html`
- Default credentials:
  - Email: `admin@patnacabs.com`
  - Password: `Admin@123`

Admin account is created automatically when backend starts for the first time.

## Features

- Customer cab booking form connected to backend API
- MySQL booking storage
- Admin JWT authentication
- Protected admin dashboard
- Dashboard cards for booking stats
- Booking list view with status update (`pending`, `confirmed`, `completed`, `cancelled`)
- Blue-white responsive UI for desktop and mobile
- Open-license travel imagery integrated from Wikimedia Commons (with attribution)

## Troubleshooting

If backend says port is already in use:

```powershell
netstat -ano | findstr :5600
taskkill /PID <PID> /F
```

Then start backend again:

```bash
npm run dev
```
