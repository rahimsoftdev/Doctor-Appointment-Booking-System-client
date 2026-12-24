# MediCare — Doctor Appointment Booking System (Client)

**Topic & Roles:** A full-stack Doctor Appointment Booking & Health Awareness platform with **Patient**, **Doctor**, and **Admin** roles—featuring real-time slot availability without double booking, Stripe payment verification, role-based dashboards with analytics charts, and doctor-authored health precaution posts.

---

## Live Links & Repositories

| Resource | URL |
| :--- | :--- |
| **Live Client (Frontend)** | https://frontend-five-lake-4mcovqbjpq.vercel.app |
| **Live Server (Backend)** | https://backend-ten-sable-30.vercel.app |
| **GitHub Repo (Client)** | https://github.com/rahimsoftdev/Doctor-Appointment-Booking-System-client |
| **GitHub Repo (Server)** | https://github.com/rahimsoftdev/Doctor-Appointment-Booking-System-server |

---

## Test Login Credentials

Use these demo accounts to test every role and dashboard on the live site:

| Role | Email | Password | Dashboard Route |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin123@gmail.com` | `admin123` | `/dashboard/admin` |
| **Doctor** | `doctor123@gmail.com` | `doctor123` | `/dashboard/doctor` |
| **Patient** | `patient123@gmail.com` | `patient123` | `/dashboard/patient` |

*(You can also register a new account via Email & Password or **Continue with Google** on `/login` or `/register`.)*

---

## Problem Statement

Patients frequently struggle with unverified doctor listings, phone-based booking delays, double-booked consultation slots, and lack of trusted preventive health guidance. Clinics and doctors also lack a unified system to manage availability, blocked off-days, appointment approvals/rescheduling, and verified online payments.

**MediCare** solves this by connecting patients, verified doctors, and administrators in one structured platform where slots are validated against conflicts in real time, bookings are confirmed only after server-verified Stripe payments, and doctors can publish verified health precaution guides.

---

## Roles & Capabilities

### 1. Patient (`/dashboard/patient`)
- Browse, search, filter (specialization, fee range, weekday), sort, and paginate verified doctors on `/doctors`.
- View doctor details, bio, chamber address, and live slot availability for any date on `/doctors/[id]`.
- Book available slots and complete payment via **Stripe Checkout** (`/payment/success` verifies payment on server).
- View personal dashboard overview with real database stats & Recharts visualizations (`/dashboard/patient`).
- View booking history with payment status and reschedule/cancel reasons (`/dashboard/patient/appointments`).
- Apply to become a doctor via validated onboarding form (`/dashboard/patient/become-doctor`).
- Edit personal profile & ImgBB avatar (`/dashboard/patient/settings`).

### 2. Doctor (`/dashboard/doctor`)
- View personal consultation stats, monthly earnings, and status charts (`/dashboard/doctor`).
- Configure available weekdays, time slots, off-dates, consultation fee, chamber address, bio, and booking toggle (`/dashboard/doctor/schedule`).
- Manage incoming appointments: **Approve**, **Complete**, **Reschedule** (pick a new non-conflicting date/slot with a reason), or **Cancel** with a reason (`/dashboard/doctor/appointments`).
- Full CRUD on precautionary health posts (`/dashboard/doctor/posts`, `/dashboard/doctor/posts/new`, `/dashboard/doctor/posts/[id]/edit`) with ImgBB cover upload, possible diseases, and remedies—strictly scoped by ownership, plus visibility into admin rejection feedback.
- Edit personal profile & avatar (`/dashboard/doctor/settings`).

### 3. Admin (`/dashboard/admin`)
- View platform-wide overview metrics (total users, doctors, pending applications, appointments, revenue, health posts) and interactive charts (`/dashboard/admin`).
- Review **Become a Doctor** applications and **Approve** (auto-creates `Doctor` record + promotes user + sends congratulatory email) or **Reject** (`/dashboard/admin/applications`).
- Moderate doctor health precaution posts: **Approve** or **Reject** with a feedback message (`/dashboard/admin/posts`).
- Monitor all platform appointments (`/dashboard/admin/appointments`) and Stripe payments (`/dashboard/admin/payments`).
- Manage all users: search, filter by role/status, change roles (`patient` / `doctor` / `admin`), **Block / Unblock**, and delete accounts (`/dashboard/admin/users`).
- Edit personal profile & avatar (`/dashboard/admin/settings`).

---

## Key Features

- **Authentication & Route Protection:** Email/Password + Google OAuth (`Better Auth`), JWT cookies verified on every private API, role-based middleware (`verifyAdmin`, `verifyDoctor`, `verifyPatient`), and Next.js `AuthGuard` with automatic `/login?redirect=...` redirect-back and dashboard skeleton loading (`DashboardSkeleton`).
- **Server-Side Listing:** `/doctors` and `/health-tips` support server-side search, filtering, sorting, and pagination synced with URL query parameters.
- **No Double Booking & Online Payment:** Slots already reserved (`Pending`, `Paid`, `Approved`, `Completed`) cannot be booked again (`409 Conflict`). Stripe sessions are verified server-side before creating appointments.
- **Responsive UI & Theme Support:** Built for mobile, tablet, and desktop with light/dark theme toggle, collapsible persistent sidebar (`localStorage`), skeleton loaders, empty states, and error recovery states.
- **Client & Server Validation:** Forms validated with **React Hook Form + Zod** on the client and **Zod** middlewares on the backend.

---

## Tech Stack (Client)

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **UI & Styling:** React 19, Tailwind CSS v4, React Icons
- **Forms & Validation:** React Hook Form, `@hookform/resolvers`, Zod
- **Data & Charts:** Axios (`withCredentials: true`), Recharts
- **Media Hosting:** ImgBB API (`uploadImageToImgbb`)

---

## Token Storage & Security Decision

- **Where the JWT is stored:** The authentication JWT is stored in an **`httpOnly` cookie** named `token` set by the Express backend (`httpOnly: true`, `secure: true`, `sameSite: "none"` in production; `sameSite: "lax"` in local development), alongside Better Auth's `httpOnly` session cookie during Google OAuth.
- **Why:** Storing JWTs in `localStorage` or `sessionStorage` exposes them to XSS (Cross-Site Scripting) attacks because any injected script can read them. An `httpOnly` cookie cannot be read by `document.cookie` or client-side JavaScript. Additionally, `next.config.mjs` proxies `/api/auth/*` and `/api/v1/*` through the frontend origin so authentication cookies remain **first-party** in production browsers and are never blocked by third-party cookie restrictions. Every protected API request also re-validates the user's current `role` and `isBlocked` status directly against MongoDB.

---

## Design Decision: Payment-First Server Verification

Instead of saving an `Appointment` document as `Pending` when a patient clicks **Book Now** and relying on the browser to report success, MediCare validates slot availability first, opens a **Stripe Checkout Session** with booking metadata, and writes nothing to MongoDB until payment succeeds. Upon returning to `/payment/success`, the client sends the Stripe `session_id` to `POST /api/v1/payments/verify-session`, where the server verifies `payment_status === "paid"` directly with Stripe's API and re-runs the conflict check before persisting both `Appointment` and `Payment` records.

**Why this decision was made:**
1. Abandoned or cancelled checkouts never leave ghost `Pending` bookings blocking real patients from booking those time slots.
2. Client requests cannot forge paid bookings without a valid, server-verified Stripe payment session.

---

## Local Development Setup

### 1. Clone & Install

```bash
git clone https://github.com/rahimsoftdev/Doctor-Appointment-Booking-System-client.git
cd Doctor-Appointment-Booking-System-client
npm install
```

### 2. Configure Environment Variables

Create `frontend/.env.local` using `.env.example` as a guide:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
```

### 3. Run Locally

```bash
npm run dev
```

Open `http://localhost:3000` in your browser (make sure the backend server is also running on port `5000`).

### 4. Production Build Check

```bash
npm run lint
npm run build
```
