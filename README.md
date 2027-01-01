# Santheza

**Verified peers. Campus handovers. Zero commission.**

Santheza is a full-stack, campus-exclusive peer-to-peer marketplace built for **Gopalan College of Engineering and Management (GCEM), Bengaluru**, with a multi-college-ready MongoDB architecture. Students can buy, sell, post wanted requests, give away free items, negotiate offers, chat in real time, and confirm safe campus handovers.

---

## 1. Main Implemented Features

### Public Marketplace Access (No Login Required)
- Browse active and reserved listings on `/explore` and `/category/:slug` with search, category, condition, department, semester, free-giveaway (`₹0`), and price-range filters plus sorting and pagination.
- Browse the **Wanted Request Board** (`/requests`) to see what students on campus are looking for.
- View full product detail pages (`/product/:id`), real view counts, and public seller profiles (`/seller/:id`) with completed handover counts and reviews.
- Share any listing directly to WhatsApp.

### Registered Student Access (Instant Signup — No Admin Approval Required)
- **Simple Registration & Login:** Sign up with Full Name, Email, Password, and optional USN (kept private). Automatically signs in and redirects to `/explore`.
- **Listings & Free Giveaways:** Create, edit, archive, reactivate, and delete listings with up to 5 images (JPG/PNG/WebP, max 2 MB each, hosted on ImageKit), or mark items as **Free Giveaways (`₹0`)**.
- **Wishlist:** Database-backed saved items (`/wishlist`).
- **Wanted Request Board:** Post, edit, and delete requests, or click **"I Have This"** to start a real-time chat with the requester.
- **Real-Time Messaging & Safety:** Socket.IO-powered 1-to-1 chat (`/dashboard/messages`), read receipts, unread counts, user blocking, reporting, and opt-in phone visibility.
- **Offers, Reservations & Two-Way Reviews:** Send offers, counteroffers, accept/decline/withdraw, reserve listings for 48 hours, confirm campus handovers from both sides, and leave 1–5 star reviews with tags (`/dashboard/payments`).
- **Real-Time Notifications:** Live notification feed (`/dashboard/notifications`) and header bell.

### Centralized Super-Admin Access (`/admin`)
- Provisioned via `npm run migrate:super-admin` using `backend/.env` credentials (never via public registration).
- **Platform Overview:** Live MongoDB counts for users, listings, conversations, messages, offers, handovers, reports, and category charts.
- **User Management:** Search/filter students, view moderation history, suspend/reactivate accounts (super-admin accounts are protected).
- **Listing & Report Moderation:** Remove/restore listings, triage listing and user reports, and view full moderation audit logs.
- **Categories & Announcements:** Create/edit/toggle categories and publish pinned campus announcements.

---

## 2. Technology Stack

| Layer | Stack |
| --- | --- |
| **Frontend (`frontend/`)** | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7, Socket.IO Client, Three.js, Recharts, Motion, Lucide React |
| **Backend (`backend/`)** | Node.js, Express.js, TypeScript, MongoDB, Mongoose, Socket.IO, bcryptjs, jsonwebtoken, Zod, Multer, ImageKit, Helmet, CORS, Express Rate Limit |
| **Package Management** | Two completely independent npm projects (`frontend/package.json` & `backend/package.json`) with separate `package-lock.json` and `node_modules/` |

---

## 3. Architecture & Folder Structure

```text
santheza/
├── frontend/
│   ├── src/
│   │   ├── assets/images/
│   │   ├── components/
│   │   │   ├── auth/           # RedirectIfAuthenticated, RequireAuth, RequireAdmin
│   │   │   ├── home/           # HeroSection (lazy 3D on desktop), Featured, Categories, Discovery
│   │   │   ├── layout/         # Header, Footer, AppLayout (+ mobile bottom nav)
│   │   │   ├── marketplace/    # MarketplaceSubnav, ProductCard, FilterBar, ReportListingModal
│   │   │   ├── three/          # Three.js interactive desk scene
│   │   │   └── ui/             # Button, Container, Modal, Toast, EmptyState
│   │   ├── context/            # AuthContext (/api/auth/me), MarketplaceContext (Socket.IO + wishlist)
│   │   ├── layouts/            # DashboardLayout (11-item sidebar), AdminLayout
│   │   ├── pages/              # Explore, Requests, Wishlist, ProductDetail, Auth, Student, Seller, Admin
│   │   ├── services/           # apiClient.ts, socketClient.ts
│   │   └── types/              # api.ts, marketplace.ts
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── vite.config.ts          # Proxies /api and /socket.io to http://localhost:5000 in dev
│
├── backend/
│   ├── src/
│   │   ├── config/             # env.ts, db.ts, bootstrap.ts, upload.ts (ImageKit)
│   │   ├── controllers/        # auth, listing, wishlist, request, messaging, notification, offerTransaction, moderation
│   │   ├── middleware/         # auth.ts (optionalAuth, requireAuth, requireAdmin), rateLimit.ts
│   │   ├── models/             # College, User, Category, Listing, Wishlist, Request, Conversation, Message, Offer, Transaction, Review, Notification, Report, Block, Announcement, ModerationLog
│   │   ├── realtime/           # socket.ts (authenticated Socket.IO rooms)
│   │   ├── routes/             # health, auth, listings, wishlist, requests, messages, notifications, offers, moderation
│   │   ├── scripts/            # migrateOptionalUsn.ts, migrateSuperAdmin.ts
│   │   ├── utils/              # errors.ts, jwt.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── tsconfig.json
│
├── .gitignore
└── README.md
```

---

## 4. Installation & Environment Setup

### Prerequisites
- **Node.js** v20+ LTS and **npm**
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas cluster)
- **ImageKit** account (for listing image uploads)

### Step 1: Install Backend Dependencies & Configure `.env`
```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and provide values for:
- `NODE_ENV` (`development` or `production`)
- `PORT` (default `5000`)
- `MONGODB_URI` (e.g., `mongodb://127.0.0.1:27017/santheza` or Atlas URI)
- `FRONTEND_URL` (e.g., `http://localhost:3000`)
- `SESSION_SECRET` (random string, 32+ characters)
- `COOKIE_NAME` (default `santheza_sid`)
- `COOKIE_SECURE` (`false` for local HTTP, `true` for HTTPS production)
- `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT`
- Optional SMTP vars (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`)

> **Security:** Never commit `backend/.env` or expose private keys (`SESSION_SECRET`, `IMAGEKIT_PRIVATE_KEY`, `SUPER_ADMIN_PASSWORD`) in frontend code.

### Step 2: Run Database Migrations (from `backend/`)
```bash
# 1. Replace legacy compound index with partial unique index for optional USN
npm run migrate:optional-usn

# 2. Create or verify the centralized super-admin account from backend/.env
npm run migrate:super-admin
```
- `migrate:optional-usn` drops the old `collegeId_1_usn_1` index if present, unsets `null`/empty USNs, normalizes valid USNs to uppercase, checks for duplicate non-empty USNs, and creates a partial unique index (`partialFilterExpression: { usn: { $type: "string" } }`).
- `migrate:super-admin` idempotently creates the super-admin account using `SUPER_ADMIN_*` env vars without duplicating accounts or overwriting an existing password.

### Step 3: Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

---

## 5. Running Locally

Start both projects in separate terminals:

**Terminal 1 — Backend (`http://localhost:5000`):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:3000`):**
```bash
cd frontend
npm run dev
```

- Frontend URL: `http://localhost:3000`
- Backend API Health: `http://localhost:5000/api/health`
- Super-Admin Dashboard: Sign in at `/login` with your `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` -> redirects to `/admin`.

---

## 6. Authentication, Authorization & Image Upload Flow

- **Authentication:** Passwords are hashed with `bcryptjs` (12 salt rounds). Login and registration issue a signed JWT inside an **HTTP-only cookie** (`santheza_sid`, `SameSite=Lax` in dev, `SameSite=None; Secure` in production). The frontend restores sessions via `GET /api/auth/me` with `credentials: 'include'`.
- **Authorization:** Every protected route validates the HTTP-only cookie via `requireAuth` and checks ownership (`listing.sellerId === req.user._id`, `conversation.participantIds.includes(req.user._id)`). Admin routes enforce `requireAdmin` (`req.user.role === 'admin'`).
- **Image Uploads:** `POST /api/listings` and `PATCH /api/listings/:id` accept `multipart/form-data` (`images` field, max 5 files, max 2 MB each, JPG/PNG/WebP). The backend uploads buffers to ImageKit under `/santheza/listings`, stores `{ url, fileId }` in MongoDB, and deletes unreferenced ImageKit files when images or listings are removed. If ImageKit credentials are missing, uploads fail explicitly with HTTP `503`.

---

## 7. API Route Overview

| Group | Endpoints |
| --- | --- |
| **Health** | `GET /api/health` |
| **Auth & Profile** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/profile`, `POST /api/auth/change-password`, `GET /api/auth/users/:id/public` |
| **Listings & Categories** | `GET /api/categories`, `GET /api/listings`, `GET /api/listings/mine`, `GET /api/listings/:id`, `POST /api/listings`, `PATCH /api/listings/:id`, `DELETE /api/listings/:id` |
| **Wishlist** | `GET /api/wishlist`, `POST /api/wishlist/toggle` |
| **Wanted Requests** | `GET /api/requests`, `GET /api/requests/mine`, `POST /api/requests`, `PATCH /api/requests/:id`, `DELETE /api/requests/:id`, `POST /api/requests/:id/respond` |
| **Messaging & Safety** | `GET /api/messages/conversations`, `POST /api/messages/conversations`, `GET /api/messages/conversations/:id/messages`, `POST /api/messages/conversations/:id/messages`, `POST /api/messages/conversations/:id/read`, `POST /api/messages/block/:userId`, `POST /api/reports` |
| **Offers & Handovers** | `POST /api/offers`, `GET /api/offers/mine`, `POST /api/offers/:id/respond`, `POST /api/offers/:id/accept-counter`, `POST /api/offers/:id/withdraw`, `GET /api/transactions/mine`, `POST /api/transactions/:id/confirm`, `POST /api/transactions/:id/cancel`, `POST /api/reviews` |
| **Notifications & Notices** | `GET /api/notifications`, `POST /api/notifications/read-all`, `POST /api/notifications/:id/read`, `GET /api/announcements` |
| **Admin (`/api/admin/*`)** | `GET /overview`, `GET /students`, `GET /students/:id/history`, `PATCH /students/:id/status`, `GET /listings`, `PATCH /listings/:id/moderate`, `GET /reports`, `POST /reports/:id/resolve`, `GET/POST/PATCH /categories`, `GET/POST/PATCH/DELETE /announcements`, `GET /logs` |

---

## 8. Typecheck, Build & Deployment

### Typecheck & Build Commands
```bash
# Backend
cd backend
npm run lint
npm run build

# Frontend
cd frontend
npm run lint
npm run build
```

### Deployment Checklist
1. **Database:** Provision MongoDB Atlas, whitelist backend IP / configure VPC, and run `npm run migrate:optional-usn` and `npm run migrate:super-admin` against the production `MONGODB_URI`.
2. **Backend:** Deploy `backend/` (e.g., Render / Railway / Fly.io) with `npm ci && npm run build`, start command `npm start`, `NODE_ENV=production`, `COOKIE_SECURE=true`, `FRONTEND_URL=https://your-frontend-domain.com`, and ImageKit credentials.
3. **Frontend:** Deploy `frontend/` (e.g., Vercel / Netlify) with `npm ci && npm run build` (output `dist/`). Set `VITE_API_URL=https://your-backend-domain.com` if frontend and backend are on different origins.

---

## 9. Troubleshooting Common Errors

- **`E11000 duplicate key error ... index: collegeId_1_usn_1`:** Run `cd backend && npm run migrate:optional-usn` to drop the legacy index and create the partial unique index.
- **`503 IMAGEKIT_NOT_CONFIGURED` on listing upload:** Ensure `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, and `IMAGEKIT_URL_ENDPOINT` are set in `backend/.env` and restart the backend.
- **Session not persisting across refresh in production:** Ensure `FRONTEND_URL` matches the exact frontend origin and `COOKIE_SECURE=true` is set over HTTPS.
- **`MongoDB connection failed: ECONNREFUSED`:** Ensure your local `mongod` service is running or `MONGODB_URI` points to a reachable Atlas cluster.
