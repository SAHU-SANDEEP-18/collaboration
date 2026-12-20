# ScaleCart — Product Requirements Document (`PRD.md`)

**Document Status:** Draft v1.0 (Implementation-Ready MVP Specification)  
**Project Name:** ScaleCart  
**Project Type:** AI-Powered E-Commerce Platform  
**Target Market:** India (INR `₹`)  
**Team:** 2 Developers (Developer A – Frontend Lead, Developer B – Backend Lead)  
**Initial Budget:** ₹0 (Free-tier cloud deployment from development to public demo)  
**Architecture:** Backend Modular Monolith (MVC + Service Layer) | Frontend Four-Layer Architecture  
**Development Approach:** Agile / Sprint-based  

---

## 1. Open Business Decisions (Must Be Resolved Before Implementation)

Per project guidelines, missing business decisions are explicitly surfaced here rather than invented. These items directly affect schema fields, UI flows, and acceptance criteria:

| ID | Open Business Question | Impacted Modules | Default Assumption Until Decided |
| :--- | :--- | :--- | :--- |
| **OBD-01** | **Product Vertical & Variant Attributes:** What product categories will the MVP catalog sell (e.g., general retail, apparel with Size/Color, electronics with RAM/Storage)? | `Products`, `Categories`, `ProductVariants`, `AI` | Support generic key-value variant attributes (e.g., `size`, `color`, `label`) so any category works. |
| **OBD-02** | **Payment Gateway Sandbox Provider:** Which payment gateway sandbox will be integrated for MVP (e.g., Razorpay Test Mode, Cashfree Sandbox, Stripe Test Mode, or a custom signed mock gateway)? | `Payments`, `Orders`, `Checkout UI` | Design an abstract Payment Service with webhook signature verification & idempotency; plug in the chosen sandbox adapter. |
| **OBD-03** | **Cash on Delivery (COD):** Is COD supported in MVP, or only online sandbox payments? | `Orders`, `Payments`, `Checkout UI` | Online sandbox payment only in MVP; COD flagged as a toggleable future enhancement. |
| **OBD-04** | **Shipping & PIN-Code Serviceability:** Are shipping fees flat-rate, threshold-based (free above `₹X`), or ₹0 for demo? Is Indian PIN-code serviceability validation required? | `Orders`, `Addresses`, `Checkout UI` | Validate 6-digit Indian PIN code format; shipping fee rule remains configurable. |
| **OBD-05** | **GST / Tax Handling:** Are catalog prices tax-inclusive, or is GST calculated separately at checkout? | `Products`, `Cart`, `Orders` | Display prices in `₹` (INR); reserve `taxAmount` field on `Order` snapshot. |
| **OBD-06** | **Order Cancellation & Return/Refund Window:** Can customers self-cancel orders before shipment, and are returns/refunds in MVP or post-MVP? | `Orders`, `Inventory`, `Payments` | Allow customer cancellation only while order status is `PENDING` or `CONFIRMED`; full returns/refunds deferred unless confirmed. |
| **OBD-07** | **Guest Cart vs. Authenticated Cart:** Can unauthenticated users add items to a cart locally and merge on login, or is login required before adding to cart? | `Cart`, `Authentication`, `Frontend App` | Support browsing unauthenticated; require sign-in for persistent server cart/checkout (guest-cart merge optional if time permits). |
| **OBD-08** | **Review Eligibility:** Can any logged-in customer review a product, or only customers with a `DELIVERED` order for that product? | `Reviews`, `Orders` | Restrict reviews to authenticated customers; verified-purchase check recommended. |
| **OBD-09** | **Manager vs. Admin RBAC Boundary:** What exact actions can a `Manager` perform vs. an `Admin` (e.g., catalog/inventory/orders vs. user role management/coupons/audit logs)? | `Admin`, `Users`, `RBAC` | `Manager`: catalog, inventory, order status; `Admin`: full system access including user roles, coupons, and audit logs. |
| **OBD-10** | **AI Usage Quotas per User:** What per-user/per-IP daily request cap should apply to Gemini AI features to protect free-tier quotas? | `AI`, `Redis`, `Rate Limiting` | Enforce strict per-user and global rate limits via Redis; degrade gracefully when quota is reached. |

---

## 2. Product Vision & Objectives

### 2.1 Vision Statement
ScaleCart is a modern, AI-powered e-commerce platform built on the MERN stack (`MongoDB`, `Express.js`, `React.js`, `Node.js` with `TypeScript`) for the Indian market. It is designed as a realistic, portfolio-grade engineering system demonstrating clean architecture, application security, automated testing, CI/CD, observability, and zero-cost cloud deployment.

### 2.2 Core Objectives
1. **End-to-End Commerce Experience:** Support product discovery, variant selection, cart management, checkout, sandbox payment verification, order tracking, and admin operations.
2. **Practical AI Integration:** Embed Google Gemini AI (via backend-only orchestration) to power a Shopping Assistant, Semantic Search, Product Description Generator, Product Recommendations, Review Summarizer, and Admin Assistant—backed by real catalog/stock/order tools.
3. **Production-Grade Engineering Standards:** Enforce Backend Modular Monolith (MVC + Service Layer), Frontend Four-Layer Architecture, strict Zod validation, RBAC, Sentry error tracking, Pino structured logging, and Git/GitHub PR workflows.
4. **Strict ₹0 Free-Tier Constraint:** Operate entirely on verified free-tier infrastructure (Cloudflare Pages, Render Free Web Service, MongoDB Atlas M0, Upstash Redis Free, ImageKit Free, Google AI Studio Free, Sentry Free, GitHub Actions) with safe degradation when limits are approached.

> **Important Limitation:** A free-tier deployment (subject to Render cold starts of ~1 minute, ephemeral local filesystem, 512 MB MongoDB Atlas M0 storage, and Upstash/Gemini quota caps) is intended for development and public demonstration—**not** for business-critical production workloads.

---

## 3. Target Users & Roles (RBAC)

All permissions are enforced on the Express backend. Frontend route guards exist only for UX and are never treated as security boundaries.

| Role | Description | Primary Capabilities |
| :--- | :--- | :--- |
| **Guest (Unauthenticated)** | Public visitor browsing the storefront | Browse categories/products, search & filter, view product details & AI review summaries, register/login. |
| **Customer** | Authenticated shopper | Manage profile & Indian delivery addresses, manage cart & wishlist, apply coupons, complete sandbox checkout, track/cancel eligible orders, submit reviews, chat with AI Shopping Assistant. |
| **Manager** | Operations / Catalog staff | Manage products, variants, categories, stock/inventory levels, upload/manage ImageKit product media, view & update order fulfillment statuses, use AI Description Generator & AI Admin Assistant. |
| **Admin** | Platform owner / Superuser | All `Manager` capabilities plus: manage user accounts & role assignments, create/manage coupons, view audit logs, monitor system health & usage quotas. |

---

## 4. Team Ownership Matrix (2-Developer Model)

| Domain / Module | Primary Owner | Secondary / Reviewer | Key Responsibilities |
| :--- | :--- | :--- | :--- |
| **Frontend Architecture (4-Layer), UI/UX, Responsive Design** | Developer A (Frontend Lead) | Developer B | Presentation, Application, Data Access, and Domain layers in React + TypeScript + Tailwind CSS. |
| **Storefront, Cart, Checkout, Customer & Admin Dashboards** | Developer A (Frontend Lead) | Developer B | All customer & admin pages, React Hook Form + Zod, TanStack Query, Zustand/Redux Toolkit. |
| **ImageKit Upload UI, AI Assistant UI, Frontend Sentry** | Developer A (Frontend Lead) | Developer B | Client-side direct upload flow, AI chat/search/summary UI, Playwright E2E & Vitest/RTL tests. |
| **Backend Modular Monolith (MVC + Service Layer)** | Developer B (Backend Lead) | Developer A | Express + TypeScript modules (`Auth`, `Users`, `Products`, `Categories`, `Cart`, `Wishlist`, `Orders`, `Payments`, `Inventory`, `Reviews`, `Coupons`, `Notifications`, `Admin`, `AI`). |
| **Database, Redis, BullMQ, ImageKit Auth, Gemini AI** | Developer B (Backend Lead) | Developer A | Mongoose schemas/indexes/transactions, Upstash Redis caching & rate limiting, ImageKit auth signatures, Gemini tool-calling, Pino + Sentry. |
| **Shared Engineering & DevOps** | Both Developers | Both Developers | API contracts (Swagger/OpenAPI), DB reviews, Git PR reviews, conflict resolution, Docker, GitHub Actions, Cloudflare/Render/Atlas deployment, security reviews. |

---

## 5. High-Level System Flow

```mermaid
flowchart LR
    U[Customer / Admin Browser] -->|HTTPS / CDN| CF[Cloudflare Pages<br/>React 4-Layer App]
    CF -->|REST API + Credentials| R[Render Free Web Service<br/>Express Modular Monolith]
    U -->|Direct Authenticated Upload| IK[ImageKit CDN & DAM]
    R -->|Auth Signature| U
    R -->|CRUD & Transactions| MDB[(MongoDB Atlas M0<br/>512 MB)]
    R -->|Cache / Rate Limit / BullMQ| RED[(Upstash Redis Free)]
    R -->|Backend-Only Prompts & Tools| GEM[Google Gemini API]
    CF -->|Frontend Errors| SEN[Sentry Free]
    R -->|Backend Errors & Pino Logs| SEN
```

---

## 6. MVP Scope vs. Future Enhancements

### 6.1 MVP Scope (Phases 1–16)
1. **Authentication & Security:** Email/password registration, bcrypt hashing, email verification, password reset, short-lived JWT access token (in-memory) + secure refresh token rotation, logout/revocation, RBAC (`Customer`, `Manager`, `Admin`), Helmet, CORS allowlist, Zod validation, rate limiting, NoSQL injection protection.
2. **Product Catalog & Discovery:** Categories, products, product variants, pagination, keyword search, price/category/rating filters, ImageKit multi-image upload & CDN optimization.
3. **Cart, Wishlist & Coupons:** Persistent cart & wishlist for authenticated users, coupon code validation & discount calculation, real-time stock checks.
4. **Checkout, Payments & Orders:** Indian address management, order creation with immutable **order snapshots** (price, title, variant at purchase time), atomic inventory reservation/deduction via MongoDB transactions, sandbox payment initiation + server-side signature/webhook verification + idempotency keys, order status tracking.
5. **Reviews:** Customer product ratings & text reviews, average rating aggregation.
6. **Admin & Manager Dashboard:** Product/variant/category CRUD, inventory stock adjustments, order status management, coupon management, ImageKit media management, audit logs.
7. **AI Features (Gemini Backend-Only):**
   - AI Shopping Assistant (tool-backed: queries real products, prices, stock, and user's own orders).
   - AI Semantic Search support.
   - AI Product Description Generator (Admin/Manager).
   - AI Product Recommendations.
   - AI Review Summarizer.
   - AI Admin Assistant (Admin/Manager).
8. **Observability, Testing & Free Deployment:** Pino structured logging, Sentry frontend/backend error tracking, health endpoints (MongoDB + Redis), Vitest/Supertest/RTL/Playwright tests, Docker, GitHub Actions CI, deployment on Cloudflare Pages + Render + Atlas + Upstash.

### 6.2 Future Enhancements (Post-MVP)
- Multi-vendor / marketplace seller onboarding.
- Real-money live payment gateway activation & automated GST invoicing (PDF).
- Live courier/logistics webhook integrations (e.g., Shiprocket/Delhivery).
- Real-time WebSocket order updates and live chat support.
- Multi-language Indian regional localization (Hindi, Tamil, etc.).
- Custom domain & paid infrastructure scaling when moving beyond demo stage.

---

## 7. Functional Requirements & Acceptance Criteria

### 7.1 Authentication & User Management (`Auth`, `Users`)
- **Owner:** Backend (Dev B) | Frontend (Dev A)
- **Requirements:**
  - Users can register with name, email, and password; password is hashed with `bcrypt`.
  - Email verification and password reset flows use temporary tokens (stored with TTL in MongoDB or Upstash Redis).
  - Login issues a short-lived JWT access token (kept in frontend memory, **never** in `localStorage`) and a refresh token with rotation and revocation on logout.
  - Customers can manage their profile and multiple Indian delivery addresses (Street, City, State, 6-digit PIN code, Phone).
- **Acceptance Criteria:**
  - *Given* a user registers with an existing email, *When* submitted, *Then* the API returns `409 Conflict` without leaking sensitive internal state.
  - *Given* a user logs out, *When* their old refresh token is reused, *Then* the backend rejects it (`401 Unauthorized`) and revokes the token family.
  - *Given* an unauthenticated or `Customer` token calls an `/admin/*` endpoint, *Then* the backend returns `403 Forbidden`.

### 7.2 Product Catalog, Variants & Media (`Products`, `Categories`, `ImageKit`)
- **Owner:** Backend (Dev B) | Frontend (Dev A)
- **Requirements:**
  - Hierarchical or flat categories with cached reads in Upstash Redis (with cache invalidation on write).
  - Products support multiple `ProductVariants` (SKU, price in `₹`, attributes, stock reference) and multiple ImageKit images.
  - Direct-to-ImageKit upload flow: Admin/Manager requests short-lived upload auth signature from backend -> Frontend uploads directly to ImageKit -> Frontend submits `url` and `fileId` to backend -> Backend verifies role/ownership and saves metadata.
  - Paginated product listing with search, category filter, price range, and sort options.
- **Acceptance Criteria:**
  - *Given* a `Manager` or `Admin` uploads a valid image (`jpg/png/webp`, within size limit), *When* saved, *Then* the product displays the optimized ImageKit CDN URL and stores the `fileId` for future deletion.
  - *Given* a `Customer` requests ImageKit upload authentication, *Then* the backend rejects the request with `403 Forbidden`.
  - *Given* Redis is temporarily unreachable, *When* a user loads products or categories, *Then* the backend falls back to MongoDB seamlessly without crashing.

### 7.3 Shopping Cart, Wishlist & Coupons (`Cart`, `Wishlist`, `Coupons`)
- **Owner:** Backend (Dev B) | Frontend (Dev A)
- **Requirements:**
  - Customers can add, update quantity, and remove product variants in their cart, and save items to a wishlist.
  - Cart validates requested quantities against current `Inventory` availability.
  - Customers can apply a coupon code (percentage or flat `₹` discount, expiry date, usage limit, minimum order value).
- **Acceptance Criteria:**
  - *Given* a variant has `3` units in stock, *When* a customer attempts to set cart quantity to `5`, *Then* the backend rejects the update with a clear stock-limit message.
  - *Given* an expired or exhausted coupon is applied, *Then* the backend returns a `400 Bad Request` explaining why the coupon is invalid.

### 7.4 Checkout, Payments & Inventory (`Orders`, `Payments`, `Inventory`)
- **Owner:** Backend (Dev B) | Frontend (Dev A)
- **Requirements:**
  - Checkout creates an `Order` with immutable `OrderItems` snapshots (product title, variant SKU, unit price at purchase, quantity) so future catalog edits never alter historical orders.
  - Inventory deduction uses atomic MongoDB operations/transactions to prevent overselling under concurrent requests.
  - Payment uses an idempotency key; backend never trusts client-side payment success flags—payment status is confirmed only after server-side signature/webhook verification.
  - Payment audit records are stored; raw card/UPI credentials are **never** stored.
- **Acceptance Criteria:**
  - *Given* two customers simultaneously checkout the last `1` unit of a SKU, *When* transactions execute, *Then* only one order succeeds and the second receives an out-of-stock error without negative inventory.
  - *Given* a client sends a forged `paymentStatus: "paid"` payload without a valid gateway signature, *Then* the backend rejects it and logs a security warning.
  - *Given* a duplicate payment webhook arrives with the same idempotency/event key, *Then* the backend processes it once and returns `200 OK` without double-charging or double-confirming.

### 7.5 Reviews & Notifications (`Reviews`, `Notifications`)
- **Owner:** Backend (Dev B) | Frontend (Dev A)
- **Requirements:**
  - Authenticated customers can submit a 1–5 star rating and review comment.
  - Asynchronous notifications (e.g., order confirmation, status updates) are queued via BullMQ (when Redis is available) with idempotent job handlers and safe fallback if Redis is down.
- **Acceptance Criteria:**
  - *Given* a customer submits a review, *Then* the product's average rating and review count update accurately.
  - *Given* Redis/BullMQ is unavailable during checkout, *Then* the order still completes and persists in MongoDB without failing the transaction.

### 7.6 AI-Powered Shopping & Admin Features (`AI` — Google Gemini)
- **Owner:** Backend (Dev B) | Frontend (Dev A)
- **Requirements:**
  - All Gemini API calls run exclusively on the backend through a centralized `AI` service with prompt management, structured JSON outputs, Zod input validation, timeouts, controlled retries, Redis response caching, and token/usage tracking.
  - **Strict Privacy Rule:** Never send passwords, access tokens, payment details, or unnecessary PII to Gemini.
  - **Tool-Backed Grounding:** The AI Shopping Assistant must query authorized backend tools for real products, prices, stock, and the authenticated user's orders—never hallucinate inventory.
  - **Human-in-the-Loop Safety:** AI must **never** autonomously execute payments, refunds, order cancellations, or inventory mutations without explicit user/admin authorization and confirmation.
- **Realistic Example (AI Shopping Assistant):**
  - *Customer:* "Find me wireless earbuds under ₹2,000 that are currently in stock."
  - *Backend AI Service:* Invokes `searchProducts({ query: "wireless earbuds", maxPrice: 2000, inStockOnly: true })`, passes sanitized product summaries to Gemini, and returns structured product cards with direct links.
- **Acceptance Criteria:**
  - *Given* the Gemini API times out or hits a free-tier rate limit (`429`), *When* a user uses AI search or chat, *Then* the backend returns a graceful fallback response (e.g., standard keyword search results or a friendly retry message) without crashing.
  - *Given* a user asks the AI Assistant to "cancel my last order and refund me", *Then* the AI explains the cancellation steps/links to the UI action rather than executing the mutation directly.

### 7.7 Admin & Manager Dashboard (`Admin`)
- **Owner:** Frontend (Dev A) | Backend (Dev B)
- **Requirements:**
  - Protected dashboard for `Manager` and `Admin` roles to manage catalog, inventory, orders, coupons, and AI-assisted product descriptions/summaries.
  - Sensitive admin mutations write immutable entries to `auditlogs`.
- **Acceptance Criteria:**
  - *Given* an `Admin` updates a product price or user role, *Then* an `AuditLog` entry records the actor ID, action, target entity, and timestamp.

---

## 8. Non-Functional Requirements

### 8.1 Security Requirements
- **Transport & Headers:** HTTPS via Cloudflare/Render; `Helmet` security headers; strict `CORS` allowlist tested in cross-origin setup (`pages.dev` -> `onrender.com`).
- **Input & Injection Defense:** `Zod` schema validation on all request bodies, query params, and route params; NoSQL injection sanitization; request payload size limits.
- **Rate Limiting:** Express + Upstash Redis distributed rate limiting on auth/login (throttling), AI endpoints, and public APIs.
- **Secrets & Logs:** All secrets in environment variables; Pino log redaction and Sentry event redaction for `password`, `token`, `authorization`, `cookie`, and payment secrets.
- **Upload Security:** MIME type + extension validation, file size caps, role checks, and `fileId` ownership verification before ImageKit deletion.

### 8.2 Performance, Availability & Cost-Control Requirements
- **Free-Tier Limits (Initial Reference — Verify Before Deployment):**
  - **MongoDB Atlas M0:** 512 MB storage.
  - **Upstash Redis Free:** 250 MB storage, 500K commands/month, 10 GB monthly bandwidth.
  - **ImageKit Forever Free:** 20 GB monthly bandwidth, 3 GB DAM storage, 2 users.
  - **Render Free Web Service:** Sleeps after inactivity (~1 min cold start), ephemeral local filesystem.
  - **Cloudflare Pages & Free Tier:** Static hosting, CDN, HTTPS, basic DDoS/WAF.
  - **Google Gemini API (AI Studio Free):** Rate-limited free-tier eligible models; subject to provider quota and data-use terms.
- **Cost Control Guardrails:**
  - Zero automatic paid upgrades; monitor quotas manually and via provider alerts.
  - Avoid unnecessary background polling; cache high-read catalog/AI responses with explicit TTLs.
  - Optimize image sizes via ImageKit transformations before delivery.
  - If a free-tier quota is reached (Redis, Gemini, ImageKit), degrade non-critical features safely while preserving core order/payment integrity.

### 8.3 Observability & Testing Requirements
- **Logging & Monitoring:** Pino structured JSON logs with unique `requestId` per request; `/health` endpoint reporting MongoDB and Redis status; Sentry Free in React and Express.
- **Testing:**
  - **Frontend:** Vitest + React Testing Library (unit/component), Playwright (critical E2E flows).
  - **Backend:** Vitest + Supertest + MongoDB integration tests covering auth, RBAC, product CRUD, cart, atomic inventory, checkout, payment verification, AI error handling, Redis outage fallback, upload permissions, and rate limits.

---

## 9. Definition of Done (MVP Feature Checklist)

A ScaleCart feature is complete only when:
1. Functional & acceptance criteria are met.
2. Backend (Modular Monolith + MVC + Service Layer) and Frontend (Four-Layer Architecture) boundaries are respected.
3. Zod validation and safe error handling are implemented.
4. Security controls (RBAC, sanitization, rate limits, log redaction) are verified.
5. Automated tests (unit/integration/security) pass in CI.
6. Pull Request is reviewed and approved by the other developer.
7. Relevant documentation and OpenAPI/Swagger specs are updated.
8. Changes are merged cleanly to `develop` / `main` via Conventional Commits.

---

## 10. Next Documents in Sequence

Once the Open Business Decisions in **Section 1** are reviewed (or confirmed with their default assumptions), the next document to generate in order is **`SRS.md` (Software Requirements Specification)**.
