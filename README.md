# MediCare — Doctor Appointment Booking System (Client)

**Topic:** A full-stack Doctor Appointment Booking & Health Awareness platform with Patient, Doctor, and Admin roles—featuring real-time slot availability without double booking, Stripe payment verification, role-based dashboards with analytics charts, and doctor-authored health precaution posts.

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

Use these demo accounts (or the **Demo Login** quick selector on `/login`) to explore every role:

| Role | Email | Password | Dashboard Route |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin123@gmail.com` | `admin123` | `/dashboard/admin` |
| **Doctor** | `doctor123@gmail.com` | `doctor123` | `/dashboard/doctor` |
| **Patient** | `patient123@gmail.com` | `patient123` | `/dashboard/patient` |

*(Users can also register a new account with Email & Password or sign in via **Continue with Google** on `/login` and `/register`.)*

---

## Problem Statement

Patients often face fragmented doctor directories, manual phone booking delays, accidental double-booked time slots, and unverified health advice online. At the same time, doctors and clinics need a centralized way to manage consultation schedules, off-days, appointment approvals/rescheduling, and verified online payments.

**MediCare** solves these problems in a single web platform by connecting patients, verified doctors, and administrators with real-time slot checks, server-verified online checkout, and specialist-authored precautionary health alerts.

---

## User Roles

- **Patient:** Searches and filters doctors, checks real-time slot availability, books and pays online, tracks appointment history & status updates, reads health precaution alerts, applies to become a doctor, and updates personal profile settings.
- **Doctor:** Manages weekly consultation days, time slots, off-dates, chamber details, and fees; approves, completes, reschedules (with reason), or cancels incoming appointments; publishes/edits/deletes precautionary health posts; and views earnings & consultation charts.
- **Admin:** Monitors platform-wide analytics and revenue, reviews and approves/rejects doctor applications, moderates doctor health precaution posts (approve or reject with feedback), views all appointments and payments, and manages users (change roles, block/unblock, delete).

---

## Key Features

- **Doctor Directory & Real-Time Slot Discovery:** Patients can browse verified doctors, search by name or specialty, filter by department or weekday, sort by rating/experience/fee, and view live available vs. already-booked slots for any date.
- **Appointment Booking Without Double Booking:** Selecting a slot validates the doctor's schedule and ensures two patients cannot book the same doctor, date, and time slot.
- **Online Payment & Verification:** Bookings are confirmed only after completing online Stripe Checkout and verifying the payment transaction—keeping unpaid checkouts from blocking real appointment slots.
- **Appointment Status & Rescheduling Flow:** Doctors can confirm paid bookings, mark consultations as completed, reschedule an appointment to a new available date and slot with a reason, or cancel with a reason and suggested alternative date. Patients can track every update and payment status from their dashboard.
- **Doctor Application & Onboarding:** Registered patients can apply to join as verified specialists via the **Become a Doctor** page. Admins receive email alerts on new applications, review details, and approve/reject applicants (approved applicants receive a congratulatory email and automatically get a doctor profile).
- **Doctor Precautionary Health Posts ("Health Alerts"):** Doctors can create, edit, and delete preventive health awareness posts—complete with cover images, descriptions, possible diseases, and practical remedies. Approved posts are published on the public Health Alerts page with direct links to book the authoring doctor, while admins can reject posts with clear feedback messages shown to the doctor.
- **Role-Based Dashboards, Analytics & Settings:** Patient, Doctor, and Admin dashboards display live metrics, interactive trend and status breakdown charts, recent activity lists, a responsive collapsible sidebar, and a Settings page for every role to edit their name, phone, address, and profile photo.
- **Responsive Design & Light/Dark Theme:** Designed for mobile, tablet, and desktop screens with skeleton loading states, empty states, error recovery actions, and theme switching.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Turbopack, Cache Components), React 19, Tailwind CSS v4, React Icons
- **Forms & Validation:** React Hook Form, `@hookform/resolvers`, Zod
- **Data Fetching & Charts:** Axios (`withCredentials: true`), Recharts
- **Image Hosting:** ImgBB API
- **Backend & Database:** Node.js, Express 5, MongoDB Atlas + Mongoose, Better Auth, JWT, Stripe, Nodemailer

---

## Where the Token Is Stored & Why

- **Storage Location:** The authentication JWT is stored in an **`httpOnly` cookie** named `token` (`httpOnly: true`, `secure: true`, `sameSite: "none"` in production; `sameSite: "lax"` in local development). During Google OAuth, Better Auth also sets an `httpOnly` session cookie which is exchanged for our JWT cookie via `/api/v1/auth/sync-token`.
- **Why `httpOnly` Cookies:** Unlike `localStorage` or `sessionStorage`, an `httpOnly` cookie cannot be accessed by client-side JavaScript (`document.cookie`), which protects user sessions from Cross-Site Scripting (XSS) token theft. To keep cookies reliable in production across separate frontend/backend Vercel deployments, `next.config.mjs` proxies `/api/auth/*` and `/api/v1/*` on the same frontend origin so cookies behave as first-party cookies in all browsers.

---

## Design Decision & Why

### Payment-First Server Verification Instead of Pending DB Pre-Creation

When a patient clicks **Book Now**, the server validates the doctor's schedule and slot conflict first, creates a Stripe Checkout Session carrying booking metadata, and does **not** insert an `Appointment` or `Payment` record yet. Only after Stripe payment succeeds and `/payment/success` triggers server-side verification (`POST /api/v1/payments/verify-session`) does the backend confirm `payment_status === "paid"` directly with Stripe, re-verify that the slot is still free, and save both the `Appointment` and `Payment` documents.

**Why:**
1. Unpaid, expired, or abandoned Stripe checkouts never create orphan `Pending` rows that block legitimate patients from booking that slot.
2. Client requests cannot spoof paid appointments without a genuine Stripe-verified transaction.

---

## Local Setup

```bash
git clone https://github.com/rahimsoftdev/Doctor-Appointment-Booking-System-client.git
cd Doctor-Appointment-Booking-System-client
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
```

Run locally or verify production build:

```bash
npm run dev
npm run lint
npm run build
```
