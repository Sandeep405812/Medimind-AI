# MediMind AI

A simple MERN stack pharmacy inventory management system for tracking medicines, batches, stock movements, expiry dates, and user roles.

## Features

- **Role-based Authentication**: JWT login and registration for Admin, Pharmacist, and Staff.
- **Dashboards**: Separate dashboards showing live medicine counts, total stock, low stock alerts, expiring/expired batches, and recent movements.
- **Medicine Management**: Add, edit, delete, search, and filter medicines by category.
- **Batch Management**: Track batch numbers, quantity, purchase price, selling price, MRP, manufacturing date, and expiry date with status badges (Active, Low Stock, Expiring Soon, Expired).
- **Inventory Control**: Stock IN, Stock OUT, and physical stock adjustment with automatic validation against stock limits and expiry dates.
- **Stock History**: Complete movement log showing previous stock, changed quantity, new stock, reason, user, and timestamp.
- **User Management (Admin)**: Search users, update roles, and activate or deactivate accounts.

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, React Router, Axios, Lucide Icons
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs

## Project Structure

```text
MediMind/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed.js
│   └── server.js
└── frontend/
    └── src/
        ├── component/
        ├── pages/
        ├── routes/
        └── services/
```

## Setup

### 1. Backend

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` using `backend/.env.example`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

Start the server:

```bash
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

## Demo Login Accounts

In development mode (`NODE_ENV !== "production"`), these demo accounts are created automatically on server startup (or manually via `node backend/seed.js`):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@medimind.com` | `admin123` |
| Pharmacist | `pharmacist@medimind.com` | `pharmacist123` |
| Staff | `staff@medimind.com` | `staff123` |

> Remove or disable demo credentials before deploying to production.
