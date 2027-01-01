# Santheza 🛍️

### Your Campus. Your Marketplace.

Santheza is a private student marketplace designed for the students of **Gopalan College of Engineering and Management (GCEM), Bengaluru**.

It provides a dedicated platform where students can buy and sell second-hand products within their college community, making affordable products more accessible while reducing waste and encouraging reuse.

Instead of relying on scattered WhatsApp groups, personal contacts and informal exchanges, Santheza brings the campus marketplace into one organized digital platform.

---

## ✨ Project Overview

Santheza is designed around a simple idea:

**Make buying and selling within your college community easier, safer and more accessible.**

Students can discover affordable products, publish their own listings, connect directly with other students and coordinate transactions without paying platform commissions.

The platform is initially focused on GCEM and is designed with the flexibility to expand to other colleges in the future.

## 🎯 Key Features

### 1. Public Marketplace

- Browse available products without logging in.
- Explore recently added and trending products.
- Search products by name and description.
- Filter products by category, condition and price range.
- Sort by newest, lowest price and highest price.
- Explore dedicated product categories.
- View detailed product information and seller profiles.

### 2. Student Authentication and Verification

- Student registration and login.
- USN-based student identification.
- College ID card upload interface.
- Email OTP verification interface.
- Student verification status.
- Profile management.
- Protected student functionality.

*The current frontend uses simulated authentication and verification. Real identity verification and email services require backend integration.*

### 3. Student Buying Experience

- Discover affordable second-hand products.
- View detailed product information.
- Explore product image galleries.
- Add and remove wishlist items.
- View seller information.
- Contact sellers through WhatsApp.
- Start conversations through in-app messaging.
- Report suspicious listings.

### 4. Seller Dashboard

Every student account can also act as a seller.

Features include:

- Create product listings.
- Upload up to five product images.
- Edit existing listings.
- Delete listings.
- Preview products before publishing.
- Mark products as sold.
- Manage active, sold and expired listings.
- Renew expired listings.
- Track listing information.

Listings follow a 30-day validity period in the frontend implementation.

### 5. College-Specific Marketplace

Santheza is designed around the actual needs of engineering students.

Product categories include:

| Category | Examples |
|---|---|
| Books & Academic Materials | Textbooks, notes, lab manuals |
| Engineering Equipment | Calculators, drawing instruments |
| Electronics | Headphones, accessories |
| Computers | Laptops, keyboards, peripherals |
| Project Components | Arduino, ESP32, sensors, robotics kits |
| Hostel Essentials | Furniture, appliances, daily-use products |
| Cycles | Bicycles and accessories |
| Other Essentials | General student products |

Future college-specific discovery can include department and semester filters.

### 6. Messaging System

- One-to-one buyer-seller conversations.
- Conversation inbox.
- Message history.
- Message timestamps.
- Unread indicators.
- Block and report options.

### 7. Payment Coordination

Santheza does not collect or hold payments.

Buyers and sellers coordinate transactions directly using:

- UPI.
- Cash during in-person exchanges.

The platform is designed around a zero-commission model.

Payment coordination interfaces in the frontend are simulations, not actual payment processing.

### 8. Admin Dashboard

A dedicated administrative experience for marketplace management.

**Dashboard Analytics**
- Registered students.
- Verified students.
- Pending verification.
- Active listings.
- Sold listings.
- Expired listings.
- Reported products.
- Marketplace activity.

**Student Management**
- View student accounts.
- Review verification information.
- Approve or reject verification.
- Suspend and reactivate accounts.

**Product Management**
- View marketplace listings.
- Review product information.
- Remove inappropriate listings.
- Restore eligible listings.

**Report Management**
- Review reported products.
- Examine report reasons.
- Dismiss reports.
- Take moderation action.

**Category Management**
- Create categories.
- Edit categories.
- Activate and deactivate categories.

Admin accounts are intended to be manually provisioned rather than created through public student registration.

### 9. Notifications

The planned notification experience includes:

- New messages.
- Buyer enquiries.
- Listing expiry reminders.
- Listing status updates.
- Student verification updates.
- Marketplace announcements.

---

## 🛠️ Technology Stack

### Frontend (`frontend/`)
| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| TypeScript | Type safety and maintainability |
| Vite | Development server and build tooling |
| Tailwind CSS 4 | Styling and responsive layouts |
| React Router | Client-side navigation |
| Motion | UI animations and transitions |
| Three.js | 3D visual experiences |
| Lucide React | Icons |
| Recharts | Dashboard data visualization |

### Backend (`backend/`)
| Technology | Purpose |
|---|---|
| Node.js + Express.js | REST API server and middleware |
| TypeScript | Type-safe backend architecture |
| MongoDB + Mongoose | Database and schema modeling |
| Helmet / CORS / Cookie-Parser | Security headers, CORS, and session cookies |
| dotenv | Environment variable management |

## 🏗️ Project Structure

The repository contains two completely independent npm projects (`frontend/` and `backend/`):

```text
santheza/
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── config/
│   │   ├── context/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.ts
│   │   │   └── env.ts
│   │   ├── routes/
│   │   │   └── health.ts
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

## 🚀 Getting Started

### Prerequisites

- Node.js (v20+ LTS recommended)
- npm
- MongoDB (local instance or MongoDB Atlas URI for backend)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/satyammishra8-1/SANTHEZA.git
cd SANTHEZA
```

### 2. Setup & run the Frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

- Frontend runs on `http://localhost:3000`
- Production build: `npm run build`
- Typecheck: `npm run lint`

### 3. Setup & run the Backend (`backend/`)

In a separate terminal:

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your `MONGODB_URI` and `SESSION_SECRET` (never commit `backend/.env`), then start the backend:

```bash
npm run dev
```

- Backend runs on `http://localhost:5000` (health check: `GET /api/health`)
- Production build: `npm run build`
- Typecheck: `npm run lint`

## 👥 User Roles

| Role | Permissions |
|---|---|
| Public Visitor | Browse and discover products |
| Student | Manage profile, wishlist and conversations |
| Student acting as Seller | Publish and manage listings |
| Admin | Manage students, listings, reports and categories |

A single student account supports both buying and selling.

## 🔐 Security and Trust

The planned production system will incorporate:

- Verified student accounts.
- USN validation.
- College ID verification.
- Duplicate account prevention.
- Role-based backend authorization.
- Listing moderation.
- User reporting.
- Secure authentication and session management.

**Important:** Current frontend-only authentication, role restrictions and verification simulations are not security boundaries. Production security must be enforced by a backend.

## 🗺️ Development Roadmap

| Phase | Scope | Status |
|---|---|---|
| Phase 1 | Brand identity and marketplace frontend foundation | Implemented |
| Phase 2 | Student authentication and account experience | In development |
| Phase 3 | Seller listing management | Planned / in development |
| Phase 4 | Messaging and payment coordination | Planned / in development |
| Phase 5 | Admin dashboard and moderation | Planned / in development |
| Phase 6 | Backend and database integration | Planned |
| Phase 7 | Real student verification and email services | Planned |
| Phase 8 | Deployment, testing and production launch | Planned |

*Update the status of each phase based on actual implementation and testing before publishing.*

## 🔮 Future Enhancements

- Node.js and Express backend.
- MongoDB database integration.
- Secure authentication and authorization.
- Real email
