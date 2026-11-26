# KNOCKOUT TRAINING
## Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** Initial Product Specification  
**Project Type:** Full-Stack Gym Membership Platform  
**Platform:** Responsive Web Application

---

## 1. Product Overview

Knockout Training is a modern gym membership management platform that allows visitors to explore gym facilities, discover training programs, register accounts, purchase membership plans and manage their memberships online.

The platform will provide a dedicated administrative dashboard through which gym administrators can manage users, membership plans, payment records and business statistics.

### Product Vision

To create a premium, reliable and user-friendly digital experience for gym members while simplifying membership and business management for gym administrators.

### Brand Identity

- Brand Name: Knockout Training
- Tagline: Train Hard. Stay Strong. Never Back Down.
- Industry: Fitness and Gym
- Target Audience: Gym enthusiasts, beginners and fitness-conscious individuals.
- Visual Identity: Premium, athletic, bold and modern.
- Primary Colors: Black, charcoal, white and red.

---

## 2. Business Objectives

1. Establish an online presence for Knockout Training.
2. Allow customers to purchase gym memberships online.
3. Reduce manual membership registration and payment management.
4. Provide users with transparent membership information.
5. Allow administrators to monitor memberships and revenue.
6. Build a scalable platform for future gym management features.

---

## 3. User Roles

### 3.1 Guest User

A visitor who has not registered or logged in.

Permissions:
- Browse the home page.
- View gym information.
- Explore fitness programs.
- View membership plans.
- Register an account.
- Log in.

### 3.2 Registered User

A customer with an authenticated account.

Permissions:
- View and edit profile information.
- Explore membership plans.
- Purchase memberships.
- View active membership.
- View membership start and expiry dates.
- Access payment history.
- Purchase another membership.

### 3.3 Administrator

A privileged user responsible for managing the platform.

Permissions:
- Access admin dashboard.
- View registered users.
- Search and manage users.
- View all membership records.
- View payment and order history.
- Manage membership plans.
- View revenue statistics.
- Monitor active and expired memberships.

Admin privileges must be verified on the backend.

---

## 4. Functional Requirements

### FR-01: Home Page

The homepage should include:

- Responsive navigation bar.
- Hero section with gym photography.
- Brand name and tagline.
- Join Now CTA.
- About section.
- Training programs.
- Gym benefits and facilities.
- Membership plan preview.
- Testimonials.
- Contact information.
- Footer.

### FR-02: About Page

Display:
- Gym introduction.
- Mission and vision.
- Gym facilities.
- Training environment.
- Why customers should choose Knockout Training.

### FR-03: Programs Page

Display available fitness programs:

- Strength Training.
- Weight Training.
- Cardio Training.
- Personal Training.

Each program should include a title, image, description and relevant details.

### FR-04: Membership Plans

The platform will initially provide three membership plans.

| Plan | Duration | Sample Price |
|---|---|---:|
| Monthly | 1 Month | ₹999 |
| Half-Yearly | 6 Months | ₹4,999 |
| Yearly | 12 Months | ₹8,999 |

Prices are configurable by the administrator.

Each membership card must display:
- Plan name.
- Duration.
- Price.
- Included benefits.
- Purchase button.

### FR-05: User Registration

Users must be able to create an account using:

- Full Name.
- Email Address.
- Password.
- Phone Number (if required).

Requirements:
- Validate user input.
- Prevent duplicate email registrations.
- Hash passwords using bcrypt.
- Store user information securely.
- Display meaningful validation errors.

### FR-06: User Authentication

The application must support:

- Login.
- Logout.
- Authentication persistence.
- Protected user routes.
- Current user profile retrieval.

Authentication will use JWT with secure HTTP-only cookies.

### FR-07: Membership Purchase

Authenticated users can purchase available membership plans.

Purchase workflow:

1. User selects a membership.
2. Frontend requests order creation.
3. Backend fetches the actual plan and price.
4. Backend creates a Razorpay order.
5. Frontend opens Razorpay Checkout.
6. User completes payment.
7. Backend verifies payment authenticity and status.
8. Verified payment is recorded.
9. Membership is activated.
10. User receives confirmation.

Membership must never be activated based only on frontend payment success.

### FR-08: Payment Integration

Payment gateway: Razorpay.

Supported functionality:
- Server-side order creation.
- Razorpay Checkout integration.
- Payment signature verification.
- Payment status verification.
- Webhook verification.
- Payment failure handling.
- Duplicate payment prevention.
- Payment history storage.

Initial development must use Razorpay test mode.

### FR-09: Membership Management

Users must be able to view:

- Current membership plan.
- Membership purchase date.
- Membership start date.
- Membership expiry date.
- Membership status.
- Payment reference.

Membership statuses:
- Pending.
- Active.
- Expired.
- Cancelled (where applicable).

Membership duration will follow calendar-month calculations.

### FR-10: User Dashboard

The dashboard must include:

- Welcome message.
- User profile.
- Membership summary.
- Active membership status.
- Start and expiry dates.
- Membership history.
- Payment history.
- Purchase membership CTA.

### FR-11: Admin Dashboard

The admin dashboard must display:

- Total registered users.
- Active memberships.
- Expired memberships.
- Total confirmed revenue.
- Recent orders.
- Recent registrations.

Admin management functionality:
- User management.
- Membership management.
- Plan management.
- Payment and order monitoring.

Revenue statistics must be calculated from verified payment records.

### FR-12: Contact Page

Display:
- Gym contact information.
- Address.
- Phone number.
- Email.
- Contact form.

Actual business contact details will be provided by the gym owner.

---

## 5. Non-Functional Requirements

### Security
- Password hashing.
- Secure authentication cookies.
- Backend authorization.
- Server-side payment verification.
- Environment-based secrets.
- Input validation.
- Rate limiting.
- Secure HTTP headers.
- Webhook signature verification.

### Performance
- Optimized images.
- Reusable React components.
- Efficient database queries.
- Responsive loading.
- Minimal unnecessary API requests.

### Responsiveness
The application must support:
- Desktop.
- Laptop.
- Tablet.
- Mobile devices.

### Reliability
- Centralized error handling.
- Payment idempotency.
- Reliable membership status checks.
- Database error handling.
- Proper payment failure recovery.

---

## 6. Technology Stack

### Frontend
- React.js
- Vite
- React Router
- Axios
- React Hook Form
- Zod
- Lucide React

### Backend
- Node.js
- Express.js
- Mongoose
- JWT
- bcrypt
- Razorpay SDK
- Helmet
- Cookie Parser
- Express Rate Limit

### Database
- MongoDB Atlas

### Payment Gateway
- Razorpay Standard Checkout

### Design
- Google Stitch

### AI Development
- Google Antigravity

### Version Control
- Git and GitHub

### Deployment
- Vercel (Frontend)
- Render (Backend)
- MongoDB Atlas (Database)

---

## 7. Database Architecture

Initial database collections:

### Users
- _id
- name
- email
- password
- phone
- role
- createdAt
- updatedAt

### Plans
- _id
- name
- durationMonths
- price
- currency
- features
- isActive
- createdAt
- updatedAt

### Orders
- _id
- userId
- planId
- amount
- razorpayOrderId
- razorpayPaymentId
- status
- createdAt

### Memberships
- _id
- userId
- planId
- orderId
- startDate
- endDate
- status
- createdAt

Database indexes should be created for frequently queried fields such as user email, Razorpay order ID and membership user ID.

---

## 8. API Requirements

### Authentication

POST /api/auth/register  
POST /api/auth/login  
POST /api/auth/logout  
GET /api/auth/me

### Membership Plans

GET /api/plans  
GET /api/memberships/my  
GET /api/memberships/history

### Payments

POST /api/payments/create-order  
POST /api/payments/verify  
POST /api/payments/webhook

### Admin

GET /api/admin/dashboard  
GET /api/admin/users  
GET /api/admin/orders  
GET /api/admin/memberships  
PATCH /api/admin/plans/:id

---

## 9. User Journey

1. Visitor opens Knockout Training.
2. Visitor explores gym information.
3. Visitor opens membership page.
4. Visitor registers or logs in.
5. User selects a membership.
6. User proceeds to Razorpay Checkout.
7. User completes payment.
8. Backend verifies payment.
9. Membership becomes active.
10. User accesses membership details through dashboard.

---

## 10. Design Requirements

Design Direction:
- Premium athletic aesthetic.
- Dark black and charcoal background.
- Bold red highlights.
- Strong typography.
- High-quality gym photography.
- Modern card layouts.
- Consistent buttons and components.
- Responsive layouts.
- Accessible color contrast.

Design screens:
1. Home.
2. About.
3. Programs.
4. Membership.
5. Login.
6. Registration.
7. User Dashboard.
8. Admin Dashboard.
9. Contact.

Google Stitch will be used to create the initial UI/UX designs before frontend development.

---

## 11. Development Phases

Phase 1: Requirements and project setup.

Phase 2: UI/UX design using Google Stitch.

Phase 3: React frontend development.

Phase 4: Express backend architecture.

Phase 5: User authentication.

Phase 6: Membership management.

Phase 7: Razorpay integration.

Phase 8: User dashboard.

Phase 9: Admin dashboard.

Phase 10: Testing and security.

Phase 11: Deployment.

Phase 12: Final improvements and documentation.

Estimated development duration: 4–6 weeks.

---

## 12. MVP Scope

The first production-ready version must include:

- Responsive public website.
- User registration and login.
- Three membership plans.
- Razorpay payment integration.
- Secure payment verification.
- Membership activation and expiry.
- User dashboard.
- Admin dashboard.
- Payment history.
- Production deployment.

---

## 13. Future Enhancements

Features outside the initial MVP:

- Automatic membership renewal.
- Email notifications.
- WhatsApp notifications.
- QR-based gym check-in.
- Attendance management.
- Trainer profiles and management.
- Workout tracking.
- Diet and nutrition plans.
- Online personal training bookings.
- Multiple gym branch management.
- Membership coupon and discount system.

---

## 14. Project Success Criteria

The project will be considered successfully completed when:

1. Users can register and authenticate securely.
2. Users can view all available membership plans.
3. Users can complete payments through Razorpay.
4. The backend correctly verifies successful payments.
5. Memberships activate only after confirmed payments.
6. Membership expiry is calculated correctly.
7. Users can access their membership information.
8. Admins can manage users, plans and memberships.
9. Payment records are accurately maintained.
10. The website works across desktop and mobile devices.
11. The application is deployed and accessible online.

---

## 15. Final Product Goal

Build Knockout Training into a production-ready gym membership platform with a premium user experience, secure payment processing and reliable membership management.

**Brand Promise: TRAIN HARD. STAY STRONG. NEVER BACK DOWN.**
