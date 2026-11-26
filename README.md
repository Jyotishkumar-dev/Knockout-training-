# Knockout Training - Gym Membership Platform

> **Train Hard. Stay Strong. Never Back Down.**

Knockout Training is a full-stack gym membership platform that allows gym enthusiasts to explore facilities and programs, register accounts, purchase membership plans online via Razorpay, and manage their active memberships through a dedicated dashboard. It also provides an administrative portal for gym administrators to monitor users, memberships, orders, and revenue statistics.

---

## Tech Stack

- **Frontend:** React 18 / 19, Vite, Tailwind CSS, React Router v6, Lucide React, Axios, React Hook Form, Zod
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Razorpay SDK, Helmet, Cookie Parser, Express Rate Limit, CORS, Dotenv
- **Database:** MongoDB Atlas
- **Payment Gateway:** Razorpay (Test Mode for development)
- **UI/UX Reference:** Google Stitch exported assets (`design-preferences/`)

---

## Project Structure

```text
knockout-training/
│
├── client/                     # Frontend React + Vite application
│   ├── public/                 # Static assets
│   └── src/
│       ├── assets/             # Images, icons, static visual resources
│       ├── components/         # Reusable UI components
│       ├── pages/              # Route pages (Home, About, Programs, etc.)
│       ├── layouts/            # Layout wrappers (Navbar, Footer, Dashboards)
│       ├── hooks/              # Custom React hooks
│       ├── services/           # API and Axios client services
│       ├── utils/              # Helper functions & formatting utilities
│       ├── App.jsx             # Main application component & routes
│       └── main.jsx            # Application entry point
│
├── server/                     # Backend Node.js + Express REST API
│   └── src/
│       ├── config/             # DB connection, Razorpay, env configuration
│       ├── controllers/        # Request handlers & business logic
│       ├── middleware/         # Auth, validation, error handling, rate limiting
│       ├── models/             # Mongoose schemas (User, Plan, Order, Membership)
│       ├── routes/             # Express API routes
│       ├── services/           # Service layer
│       ├── utils/              # Token generation, helpers, error classes
│       └── server.js           # Server entry point
│
├── design-preferences/         # Google Stitch UI/UX design export
│   ├── knockout_athletic/      # DESIGN.md (colors, typography, tokens)
│   ├── knockout_training_home_page/
│   ├── knockout_training_about_us/
│   ├── knockout_training_programs/
│   └── knockout_training_membership_plans/
│
├── prd.md                      # Complete Product Requirements Document
├── .gitignore                  # Git ignore rules
└── README.md                   # Project documentation
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.x or newer, v20+ recommended)
- [npm](https://www.npmjs.com/) (v9.x or newer)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas connection string)
- [Razorpay](https://razorpay.com/) Account (Key ID & Key Secret for test mode)

---

### Setup & Installation

1. **Install Root, Client & Server Dependencies**

   ```bash
   # In client directory
   cd client
   npm install

   # In server directory
   cd ../server
   npm install
   ```

2. **Configure Environment Variables**

   - **Frontend:** Copy `client/.env.example` to `client/.env`:
     ```bash
     cd client
     cp .env.example .env
     ```

   - **Backend:** Copy `server/.env.example` to `server/.env`:
     ```bash
     cd server
     cp .env.example .env
     ```
     Fill in your `MONGODB_URI`, `JWT_SECRET`, and Razorpay test credentials.

---

### Running the Project

#### Run Frontend (Client)

```bash
cd client
npm run dev
```
Frontend runs at: `http://localhost:5173`

#### Run Backend (Server)

```bash
cd server
npm run dev
```
Backend API runs at: `http://localhost:5000` (Healthcheck: `http://localhost:5000/api/health`)

---

## Development Roadmap & Next Phases

- **Phase 1: Requirements & Project Setup** (Completed)
- **Phase 2: Design Token & Layout Integration** (Google Stitch tokens into Tailwind config & layouts)
- **Phase 3: React Frontend Core Pages** (Home, About, Programs, Membership Plans)
- **Phase 4: Express Backend Architecture & Database Connection** (MongoDB Atlas connection, initial models)
- **Phase 5: User Authentication** (JWT, bcrypt, secure HTTP-only cookies, auth middleware)
- **Phase 6: Membership & Razorpay Integration** (Order creation, signature verification, webhooks)
- **Phase 7: Dashboards** (User Membership Dashboard & Admin Management Portal)
- **Phase 8: End-to-End Testing & Production Deployment**
