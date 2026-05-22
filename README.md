# Averon Drive Frontend

## Overview

This is the React frontend for **Averon Drive - Car Rental Management System**.

It provides the user interface for:

- public vehicle browsing
- customer registration and login
- customer booking management
- front desk booking operations
- mechanic inspection and maintenance work
- cleaner task updates
- manager, owner, and admin dashboards

The frontend is intentionally built with a **simple academic project structure** so it stays readable and easy to explain.

## Tech Stack

- React.js
- Vite
- JavaScript
- React Router
- Axios
- Plain CSS

## Frontend Structure

```text
src/
├── api/
├── components/
├── context/
├── pages/
│   ├── public/
│   ├── customer/
│   ├── staff/
│   ├── manager/
│   └── owner/
├── routes/
├── styles/
└── utils/
```

## Main UI Features

### Public

- home page
- vehicle catalog
- vehicle details
- login
- register

### Customer

- customer dashboard
- my bookings
- profile page

### Front Desk

- front desk dashboard
- booking management

### Mechanic

- mechanic dashboard
- inspection and maintenance page

### Cleaner

- cleaner dashboard
- cleaning task updates

### Manager and Admin

- manager dashboard
- vehicle management
- user management
- reports

### Owner

- owner dashboard

## Backend Connection

The frontend connects to:

- `http://localhost:8080/api`

Axios configuration:

- base URL is centralized in `src/api/apiClient.js`
- requests use `withCredentials: true`
- authentication depends on the backend session

Make sure the backend is running before you start testing login, bookings, or dashboards.

## How to Run

Open a terminal inside this project folder.

Install dependencies if needed:

```powershell
npm.cmd install
```

Run the development server:

```powershell
npm.cmd run dev
```

Frontend default URL:

- `http://localhost:5173`

## Build Check

Verified successfully in this workspace:

```powershell
npm.cmd run build
```

## Sample Login Credentials

These accounts come from the backend seed data:

- `admin@averon.com` / `password123`
- `customer@averon.com` / `password123`
- `frontdesk@averon.com` / `password123`
- `mechanic@averon.com` / `password123`
- `cleaner@averon.com` / `password123`
- `manager@averon.com` / `password123`
- `owner@averon.com` / `password123`

## Notes for Testing

- customer bookings require logging in as `CUSTOMER`
- front desk booking actions require `FRONT_DESK`, `MANAGER`, or `ADMIN`
- inspection and maintenance screens require `MECHANIC` or higher access
- cleaning task updates require `CLEANER` or higher access
- reports depend on manager, owner, or admin permissions

## Known Limitations

- authentication is session-based and depends on the backend being available
- no image upload is included; vehicle images use URLs
- the UI is desktop/laptop focused rather than mobile-first
- reporting is intentionally simple and table/card based
