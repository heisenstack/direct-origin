# 🌿 CoopMarket

> **AI-powered B2B marketplace connecting Morocco's cooperatives directly to professional buyers.**  
> Built for the hackathon theme: *"L'IA et l'innovation au service de la performance et de la compétitivité des entreprises et de l'économie sociale et solidaire"*

---

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
  - [Run Everything](#run-everything)
- [Backend — Spring Boot](#backend--spring-boot)
  - [Project Structure](#backend-project-structure)
  - [Data Model](#data-model)
  - [API Endpoints](#api-endpoints)
    - [Authentication](#authentication--apiauth)
    - [Cooperatives](#cooperatives--apicooperatives)
    - [Products](#products--apiproducts)
    - [RFQ (Request for Quote)](#rfq-request-for-quote--apirfqs)
    - [Orders](#orders--apiorders)
    - [AI Endpoints](#ai-endpoints--apiai)
  - [Security](#security)
  - [AI Integration](#ai-integration)
  - [Configuration](#configuration)
- [Frontend — Angular 17](#frontend--angular-17)
  - [Project Structure](#frontend-project-structure)
  - [Design System](#design-system)
  - [Pages & Routes](#pages--routes)
  - [Shared Components](#shared-components)
  - [Services](#services)
- [Environment Variables](#environment-variables)
- [Database Schema](#database-schema)
- [Demo Flow](#demo-flow)
- [Team](#team)

---

## Project Overview

CoopMarket solves a critical problem: Morocco's **20,000+ registered cooperatives** (argan, saffron, olive oil, crafts, honey) produce world-class goods but sell through intermediaries who capture **60% of the margin**. Cooperative managers — most of them women in rural areas — have no digital presence, no market data, and no access to formal finance.

CoopMarket is a **B2B marketplace + AI engine** with two user types:

- **Cooperatives (sellers)** — list products, generate AI product sheets, view demand forecasts, accept buyer quotes, build a CoopScore for microfinance access.
- **Buyers (hotels, exporters, restaurants, European distributors)** — browse verified cooperatives, search by product/region, submit RFQs, receive AI-suggested prices, track orders.

**Three pillars of the hackathon theme, all active simultaneously:**

| Pillar | How CoopMarket delivers |
|--------|------------------------|
| **Économie Sociale & Solidaire** | Cooperatives are the primary actors — not beneficiaries. They gain market access, data, and financial history. |
| **Performance & Compétitivité** | +40% average revenue per cooperative. 3× faster time-to-deal. Direct B2B pricing replaces intermediaries. |
| **IA & Innovation** | 4 concrete AI features: demand forecasting, product sheet generation, price optimization, CoopScore credit scoring. |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Angular 17 Frontend                     │
│   Public Marketplace · Cooperative Dashboard · AI Tools    │
│              RFQ Flow · Auth · Admin                        │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/REST (JWT)
                         │ Proxy: localhost:4200 → localhost:8080
┌────────────────────────▼────────────────────────────────────┐
│              Spring Boot 3 Monolith (port 8080)             │
│                                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │   Auth   │ │  Coop    │ │ Product  │ │  RFQ/Order   │  │
│  │ /api/auth│ │  /api/   │ │ /api/    │ │  /api/rfqs   │  │
│  │          │ │  coops   │ │ products │ │  /api/orders │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Spring AI Layer  (/api/ai/*)                 │  │
│  │   Sheet Generator · Forecast · Pricing · CoopScore   │  │
│  └──────────────────┬─────────────────────────────────┘   │
│                     │ HTTPS                                 │
│                     ▼ OpenAI API (GPT-4o-mini)             │
└─────────────────────────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│               PostgreSQL  (port 5432)                       │
│     users · cooperatives · products · rfqs · orders        │
└─────────────────────────────────────────────────────────────┘
```

**Monolithic design** — intentional for the hackathon. One Spring Boot app, one Angular app, one database. No microservices, no message queues, no separate AI service. Everything runs with `docker-compose up`.

---

## Tech Stack

### Backend
| Layer | Technology |
|-------|------------|
| Framework | Spring Boot 3.2 |
| Language | Java 21 |
| REST API | Spring Web (MVC) |
| Security | Spring Security + JWT (JJWT) |
| ORM | Spring Data JPA + Hibernate |
| Database | PostgreSQL 16 |
| Migrations | Flyway |
| AI | Spring AI 1.0 → OpenAI GPT-4o-mini |
| File storage | Local filesystem (`/uploads`) |
| API docs | SpringDoc OpenAPI (Swagger UI) |
| Build | Maven |
| Container | Docker + Docker Compose |

### Frontend
| Layer | Technology |
|-------|------------|
| Framework | Angular 17 (standalone components) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | Angular Material |
| Charts | Chart.js |
| HTTP | Angular HttpClient + interceptors |
| Routing | Angular Router with route guards |
| Icons | Lucide Angular |

---

## Getting Started

### Prerequisites

- Java 21+
- Node.js 20+
- Docker + Docker Compose
- An OpenAI API key (for AI features)

### Backend Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-team/coopmarket.git
cd coopmarket

# 2. Start PostgreSQL via Docker
docker-compose up -d postgres

# 3. Set environment variables (or edit application.yml)
export OPENAI_API_KEY=sk-...
export JWT_SECRET=your-32-char-minimum-secret-key

# 4. Run the Spring Boot app
cd coopmarket-api
./mvnw spring-boot:run

# API is live at:  http://localhost:8080
# Swagger UI at:   http://localhost:8080/swagger-ui.html
```

### Frontend Setup

```bash
cd coopmarket-ui

# 1. Install dependencies
npm install

# 2. Start the dev server (proxy handles API calls to localhost:8080)
ng serve --proxy-config proxy.conf.json --open

# App is live at: http://localhost:4200
```

### Run Everything

```bash
# From project root — starts postgres + Spring Boot + serves frontend build
docker-compose up --build
```

---

## Backend — Spring Boot

### Backend Project Structure

```
coopmarket-api/
├── src/main/java/ma/coopmarket/
│   ├── CoopMarketApplication.java
│   ├── config/
│   │   ├── SecurityConfig.java        # JWT filter chain, CORS, public routes
│   │   ├── JwtConfig.java             # Token expiry, secret key
│   │   ├── OpenApiConfig.java         # Swagger UI config + JWT bearer scheme
│   │   └── AiConfig.java              # Spring AI ChatClient bean
│   ├── domain/
│   │   ├── user/
│   │   │   ├── User.java              # Entity: id, email, passwordHash, role
│   │   │   ├── UserRole.java          # Enum: COOP, BUYER, ADMIN
│   │   │   ├── UserRepository.java
│   │   │   ├── UserService.java
│   │   │   └── UserController.java
│   │   ├── cooperative/
│   │   │   ├── Cooperative.java       # Entity: name, region, category, coopScore
│   │   │   ├── CooperativeRepository.java
│   │   │   ├── CooperativeService.java
│   │   │   └── CooperativeController.java
│   │   ├── product/
│   │   │   ├── Product.java           # Entity: name, price, aiSheetFr, aiSheetEn
│   │   │   ├── ProductCategory.java   # Enum: ARGAN, SAFRAN, OLIVE, ARTISANAT, MIEL
│   │   │   ├── ProductRepository.java
│   │   │   ├── ProductService.java
│   │   │   └── ProductController.java
│   │   ├── rfq/
│   │   │   ├── Rfq.java               # Entity: quantity, deliveryDate, status
│   │   │   ├── RfqStatus.java         # Enum: PENDING, ACCEPTED, DECLINED, ORDERED
│   │   │   ├── RfqRepository.java
│   │   │   ├── RfqService.java
│   │   │   └── RfqController.java
│   │   └── order/
│   │       ├── Order.java             # Entity: totalPrice, status
│   │       ├── OrderStatus.java       # Enum: PENDING, CONFIRMED, SHIPPED, DELIVERED
│   │       ├── OrderRepository.java
│   │       ├── OrderService.java
│   │       └── OrderController.java
│   ├── ai/
│   │   ├── AiService.java             # Spring AI facade — all LLM calls
│   │   ├── ForecastService.java       # Rule-based demand forecasting
│   │   └── AiController.java
│   ├── security/
│   │   ├── JwtFilter.java             # OncePerRequestFilter, validates Bearer token
│   │   ├── JwtUtil.java               # generateToken(), validateToken(), extractEmail()
│   │   └── AuthController.java        # /api/auth/register, /login, /me
│   └── shared/
│       ├── ApiResponse.java           # Wrapper: { success, message, data }
│       ├── GlobalExceptionHandler.java
│       └── FileStorageService.java    # Save/serve uploaded images
├── src/main/resources/
│   ├── application.yml
│   └── db/migration/
│       ├── V1__create_users.sql
│       ├── V2__create_cooperatives.sql
│       ├── V3__create_products.sql
│       ├── V4__create_rfq.sql
│       └── V5__create_orders.sql
└── docker-compose.yml
```

---

### Data Model

```
User (1) ──────────── (1) Cooperative
                              │
                              │ (1:N)
                              ▼
                          Product
                              │
                              │ (1:N)
                              ▼
User (BUYER) (1) ──── (N) Rfq ──── (1:1) Order
```

| Entity | Key Fields |
|--------|-----------|
| `User` | id, email, passwordHash, role (COOP/BUYER/ADMIN), fullName, phone |
| `Cooperative` | id, user (1:1), name, region, productCategory, certifications[], coopScore, verified |
| `Product` | id, cooperative (N:1), name, category, pricePerUnit, unit, stockQty, aiSheetFr, aiSheetEn, imageUrl |
| `Rfq` | id, buyer (N:1), product (N:1), quantity, deliveryDate, message, aiSuggestedPrice, status |
| `Order` | id, rfq (1:1), cooperative (N:1), buyer (N:1), totalPrice, status |

---

### API Endpoints

All endpoints return:
```json
{ "success": true, "message": "...", "data": { ... } }
```

Authentication uses **Bearer JWT tokens** in the `Authorization` header.

---

#### Authentication — `/api/auth`

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `POST` | `/api/auth/register/buyer` | Register a new user. Body: `{ email, password, fullName, phone }`. | Public |
| `POST` | `/api/auth/register/coop` | Register a new user. Body: `{ email, password, fullName, phone, name, region, description, membersNumber, category, phone }`. | Public |
| `POST` | `/api/auth/login` | Login. Body: `{ email, password }`. Returns `{ token, user }`. | Public |
| `GET` | `/api/auth/me` | Get authenticated user's profile. | JWT |

**Register request body (cooperative user):**
```json
{
  "email": "fatima@tizougarine.ma",
  "password": "securepassword",
  "fullName": "Fatima Ait Benhaddou",
  "phone": "+212600000000",
  "role": "COOP",
  "name": "Tizougarine",
  "region": "Souss-Massa",
  "description": "Cooperative of argan oil producers",
  "membersNumber": 15,
  "category": "Argan Oil"
}
```

**Login response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": { "id": 1, "email": "fatima@tizougarine.ma", "role": "COOP", "fullName": "Fatima Ait Benhaddou" }
}
```

---

#### Cooperatives — `/api/cooperatives`

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/api/cooperatives` | List all verified cooperatives. Query params: `?region=Souss&category=ARGAN` | Public |
| `GET` | `/api/cooperatives/{id}` | Get full cooperative profile including products. | Public |
| `GET` | `/api/cooperatives/me` | Get the cooperative profile of the logged-in COOP user. | COOP |
| `POST` | `/api/cooperatives` | Create cooperative profile. Body: `{ name, region, productCategory, description, certifications[] }` | COOP |
| `PUT` | `/api/cooperatives/{id}` | Update cooperative info. Body: same as POST. | COOP (own) |
| `PUT` | `/api/cooperatives/{id}/verify` | Admin marks cooperative as verified. | ADMIN |
| `POST` | `/api/cooperatives/{id}/logo` | Upload cooperative logo. Multipart: `file`. | COOP (own) |

**Cooperative response object:**
```json
{
  "id": 1,
  "name": "Coopérative Tizougarine",
  "region": "Souss-Massa",
  "productCategory": "ARGAN",
  "description": "Coopérative féminine produisant de l'huile d'argan bio depuis 1998.",
  "certifications": ["Bio", "Fair Trade"],
  "logoUrl": "/uploads/coops/1/logo.jpg",
  "coopScore": 72,
  "verified": true
}
```

---

#### Products — `/api/products`

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/api/products` | Browse all active products. Query params: `?search=argan&category=ARGAN&region=Souss&page=0&size=12` | Public |
| `GET` | `/api/products/{id}` | Full product detail including AI-generated sheets and cooperative profile. | Public |
| `GET` | `/api/products/mine` | List all products belonging to the logged-in cooperative. | COOP |
| `POST` | `/api/products` | Create a product. Multipart: `image` (file) + `data` (JSON). | COOP |
| `PUT` | `/api/products/{id}` | Update product info or stock. Body: partial product fields. | COOP (own) |
| `DELETE` | `/api/products/{id}` | Deactivate a product (sets `active = false`). | COOP (own) |

**Product request body (JSON part of multipart):**
```json
{
  "name": "Huile d'Argan Bio Premium",
  "category": "ARGAN",
  "description": "Huile d'argan 100% pure, extraite à froid, certifiée biologique.",
  "pricePerUnit": 95.00,
  "unit": "L",
  "stockQty": 500
}
```

**Product response object:**
```json
{
  "id": 3,
  "name": "Huile d'Argan Bio Premium",
  "category": "ARGAN",
  "description": "...",
  "pricePerUnit": 95.00,
  "unit": "L",
  "stockQty": 500,
  "imageUrl": "/uploads/products/3/image.jpg",
  "aiSheetFr": "**Huile d'Argan Bio Premium** — Coopérative Tizougarine...",
  "aiSheetEn": "**Premium Organic Argan Oil** — Tizougarine Cooperative...",
  "active": true,
  "cooperative": { "id": 1, "name": "Coopérative Tizougarine", "region": "Souss-Massa", "verified": true }
}
```

---

#### RFQ (Request for Quote) — `/api/rfqs`

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `POST` | `/api/rfqs` | Buyer submits an RFQ for a product. Body: `{ productId, quantity, deliveryDate, message }` | BUYER |
| `GET` | `/api/rfqs/mine` | Buyer: list all RFQs submitted by the logged-in buyer. | BUYER |
| `GET` | `/api/rfqs/inbox` | Coop: list all RFQs received for the logged-in cooperative's products. | COOP |
| `PUT` | `/api/rfqs/{id}/accept` | Coop accepts an RFQ. Automatically creates an Order. RFQ status → `ACCEPTED`. | COOP |
| `PUT` | `/api/rfqs/{id}/decline` | Coop declines an RFQ. RFQ status → `DECLINED`. | COOP |

**RFQ request body:**
```json
{
  "productId": 3,
  "quantity": 200,
  "deliveryDate": "2025-11-15",
  "message": "Interested in a recurring monthly order if quality matches."
}
```

**RFQ response object:**
```json
{
  "id": 7,
  "quantity": 200,
  "deliveryDate": "2025-11-15",
  "message": "Interested in a recurring monthly order...",
  "aiSuggestedPrice": 92.50,
  "status": "PENDING",
  "product": { "id": 3, "name": "Huile d'Argan Bio Premium", "pricePerUnit": 95.00, "unit": "L" },
  "createdAt": "2025-10-01T14:32:00"
}
```

> **Note:** When a COOP calls `/accept`, the backend automatically creates an Order record with `totalPrice = rfq.quantity × product.pricePerUnit` and status `CONFIRMED`. The RFQ status is updated to `ORDERED`.

---

#### Orders — `/api/orders`

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/api/orders/mine` | Buyer: list all orders placed by the logged-in buyer. | BUYER |
| `GET` | `/api/orders/coop` | Coop: list all orders received by the logged-in cooperative. | COOP |
| `PUT` | `/api/orders/{id}/status` | Coop updates order status. Body: `{ status: "SHIPPED" \| "DELIVERED" }` | COOP |
| `GET` | `/api/orders/admin` | Admin: list all orders across the platform. | ADMIN |
| `GET` | `/api/orders/monthly-revenue` | Coop: monthly revenue totals for the last 6 months (used by Chart.js). | COOP |

**Monthly revenue response (for Chart.js):**
```json
{
  "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
  "values": [3200, 4100, 3800, 5600, 7200, 8240]
}
```

---

#### AI Endpoints — `/api/ai`

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `POST` | `/api/ai/generate-sheet/{productId}` | Calls OpenAI to generate professional product sheets in French and English. Saves result to `product.aiSheetFr` and `product.aiSheetEn` in DB. Returns updated product. | COOP |
| `GET` | `/api/ai/forecast/{coopId}` | Returns a 9-month demand forecast: 6 past months (actual from DB) + 3 future (AI projected). Includes a natural-language insight string. | COOP |
| `GET` | `/api/ai/price-suggestion/{productId}` | AI-suggested price range for a given quantity. Query param: `?qty=200`. Returns min/max price and rationale. | COOP, BUYER |
| `GET` | `/api/ai/coop-score/{coopId}` | Computes the CoopScore (0–100) based on platform activity. Returns score + factor breakdown. Score ≥ 60 flags microfinance eligibility. | COOP, ADMIN |

**Generate Sheet response:**
```json
{
  "id": 3,
  "aiSheetFr": "**Huile d'Argan Bio Premium**\n\nProduite par la Coopérative Tizougarine dans la région de Souss-Massa...",
  "aiSheetEn": "**Premium Organic Argan Oil**\n\nProduced by Tizougarine Cooperative in the Souss-Massa region..."
}
```

**Forecast response:**
```json
{
  "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
  "actual":   [120, 145, 130, 180, 210, 240, null, null, null],
  "forecast": [null, null, null, null, null, null, 310, 290, 260],
  "insight": "Pic de demande prévu en novembre. Nous recommandons d'augmenter la production de 35% en septembre pour anticiper les commandes européennes de fin d'année."
}
```

**Price Suggestion response:**
```json
{
  "minPrice": 88.00,
  "maxPrice": 105.00,
  "unit": "MAD/L",
  "rationale": "Based on market benchmarks for certified organic argan oil at 200L volume, with current seasonal demand from European buyers."
}
```

**CoopScore response:**
```json
{
  "score": 72,
  "eligible": true,
  "threshold": 60,
  "factors": {
    "ordersCompleted": { "score": 30, "max": 30, "label": "Commandes réalisées" },
    "profileComplete": { "score": 20, "max": 20, "label": "Profil complet" },
    "certifications":  { "score": 12, "max": 20, "label": "Certifications" },
    "responseRate":    { "score": 10, "max": 30, "label": "Taux de réponse aux demandes" }
  }
}
```

---

### Security

- **JWT authentication**: Tokens expire after 24 hours. Generated with JJWT library using HS256.
- **Role-based access**: `@PreAuthorize("hasRole('COOP')")` on all cooperative-only endpoints.
- **Ownership checks**: COOP users can only modify their own products, cooperatives, and RFQs.
- **Public routes**: `GET /api/products`, `GET /api/cooperatives`, `POST /api/auth/**` require no token.
- **CORS**: Configured to allow `http://localhost:4200` in development.

---

### AI Integration

All AI runs via **Spring AI 1.0** inside the monolith — no separate Python service.

```yaml
# application.yml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
      chat:
        options:
          model: gpt-4o-mini
          temperature: 0.3
```

The `AiService.java` uses `ChatClient` with structured prompts for each feature. All AI responses are stored in the database on first call to avoid repeated API costs during demos.

---

### Configuration

**`application.yml`:**
```yaml
server:
  port: 8080

spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/coopmarket
    username: ${DB_USER:postgres}
    password: ${DB_PASS:postgres}
  jpa:
    hibernate:
      ddl-auto: validate
  flyway:
    enabled: true
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
      chat.options.model: gpt-4o-mini
  servlet:
    multipart:
      max-file-size: 10MB

app:
  jwt-secret: ${JWT_SECRET}
  jwt-expiry-ms: 86400000
  upload-dir: ./uploads

springdoc:
  swagger-ui:
    path: /swagger-ui.html
```

---

## Frontend — Angular 17

### Frontend Project Structure

```
coopmarket-ui/
├── src/app/
│   ├── app.config.ts               # providers: router, HttpClient, animations
│   ├── app.routes.ts               # all routes with lazy loading + guards
│   ├── app.component.ts            # root component: <router-outlet>
│   ├── core/
│   │   ├── auth.service.ts         # login(), register(), logout(), getRole(), getToken()
│   │   ├── jwt.interceptor.ts      # attaches Authorization: Bearer token to all requests
│   │   └── auth.guard.ts           # CanActivateFn — redirects by role
│   ├── shared/
│   │   ├── components/
│   │   │   ├── navbar/             # Dark ink navbar, role-aware links
│   │   │   ├── stat-card/          # Reusable metric card (value + label + color)
│   │   │   ├── badge/              # Status badge (PENDING / ACCEPTED / DECLINED)
│   │   │   ├── loading-spinner/    # Animated spinner for async states
│   │   │   ├── product-card/       # Product tile for marketplace grid
│   │   │   └── empty-state/        # Empty list placeholder with illustration
│   │   └── models/
│   │       ├── user.model.ts
│   │       ├── cooperative.model.ts
│   │       ├── product.model.ts
│   │       ├── rfq.model.ts
│   │       └── order.model.ts
│   ├── services/
│   │   ├── cooperative.service.ts  # getAll(), getMine(), create(), update()
│   │   ├── product.service.ts      # getAll(), getById(), getMine(), create(), update()
│   │   ├── rfq.service.ts          # submit(), getMine(), getInbox(), accept(), decline()
│   │   └── ai.service.ts           # generateSheet(), getForecast(), getPriceSuggestion(), getCoopScore()
│   └── features/
│       ├── auth/
│       │   ├── login/              # Login form → AuthService.login() → redirect by role
│       │   └── register/           # Register form with role selection
│       ├── marketplace/
│       │   ├── home/               # Public marketplace: hero + search + product grid
│       │   ├── product-list/       # Full product browser with filters
│       │   ├── product-detail/     # Product page with AI sheet FR/EN tabs + RFQ button
│       │   └── rfq-form/           # Buyer RFQ form with live AI price suggestion
│       └── cooperative/
│           ├── dashboard/          # Stats + CoopScore + revenue chart + pending RFQs
│           ├── ai-tools/           # Sheet generator + demand forecast + CoopScore breakdown
│           ├── rfq-inbox/          # Incoming RFQ list with accept/decline
│           └── product-manage/     # Product CRUD + AI generate sheet button
├── tailwind.config.js
├── proxy.conf.json                 # { "/api": { "target": "http://localhost:8080" } }
└── angular.json
```

---

### Design System

**Color palette — warm & earthy:**

| Token | Hex | Usage |
|-------|-----|-------|
| `clay` | `#C4603A` | Primary CTAs, price badges, key accents |
| `clay-light` | `#E8845E` | Hover states |
| `clay-bg` | `#FDF1EC` | Card backgrounds, hero tints |
| `olive` | `#5C6B2E` | Success, SSE branding, chart bars |
| `olive-light` | `#7A8F3A` | Hover, forecast line |
| `olive-bg` | `#F2F5E8` | Success backgrounds |
| `linen` | `#FBF7F2` | Page background |
| `sand` | `#E8DCC8` | Borders, dividers, input borders |
| `ink` | `#2C1A0E` | Headlines, navbar background |
| `ink-2` | `#6B4F3A` | Body text |
| `ink-3` | `#A08060` | Muted text, labels |
| `amber` | `#D4902A` | Warnings, pending states, CoopScore |

**Typography:**
- **Headings:** Playfair Display (serif) — `font-serif`
- **Body:** Plus Jakarta Sans — `font-sans`
- **Code/routes:** JetBrains Mono — `font-mono`

---

### Pages & Routes

| Route | Component | Auth | Description |
|-------|-----------|------|-------------|
| `/` | `HomeComponent` | Public | Marketplace hero + search + product grid |
| `/products` | `ProductListComponent` | Public | Full product browser with category/region filters |
| `/products/:id` | `ProductDetailComponent` | Public | Product detail with AI sheet tabs + RFQ button |
| `/rfq/:productId` | `RfqFormComponent` | BUYER | RFQ submission form with live AI price suggestion |
| `/login` | `LoginComponent` | Public | Login form — redirects by role after success |
| `/register` | `RegisterComponent` | Public | Registration with role selection |
| `/coop/dashboard` | `DashboardComponent` | COOP | Stats, CoopScore, revenue chart, pending RFQs |
| `/coop/products` | `ProductManageComponent` | COOP | Product CRUD + AI sheet generator |
| `/coop/rfqs` | `RfqInboxComponent` | COOP | Incoming RFQs — accept or decline |
| `/coop/ai` | `AiToolsComponent` | COOP | Demand forecast + sheet generator + CoopScore |

---

### Shared Components

| Component | Selector | Inputs | Description |
|-----------|----------|--------|-------------|
| `NavbarComponent` | `app-navbar` | — | Dark ink top bar. Shows Dashboard link if COOP, Orders if BUYER, Login/Register if unauthenticated. |
| `StatCardComponent` | `app-stat-card` | `value`, `label`, `color` | Reusable KPI card. Color: `'clay' \| 'olive' \| 'amber'`. |
| `BadgeComponent` | `app-badge` | `label`, `variant` | Status badge. Variant: `'pending' \| 'accepted' \| 'declined' \| 'ordered'`. |
| `LoadingSpinnerComponent` | `app-loading-spinner` | `message?` | Animated clay spinner with optional message. |
| `ProductCardComponent` | `app-product-card` | `product: Product` | Product tile with emoji, name, coop, price, verified badge. |
| `EmptyStateComponent` | `app-empty-state` | `title`, `message` | Centered empty state illustration for empty lists. |

---

### Services

All services follow the same pattern: `HttpClient` injected, base URL set, typed return observables.

| Service | Method | HTTP Call |
|---------|--------|-----------|
| `AuthService` | `login(email, password)` | `POST /api/auth/login` |
| `AuthService` | `register(data)` | `POST /api/auth/register` |
| `AuthService` | `getRole()` | reads from `localStorage` |
| `ProductService` | `getAll(params?)` | `GET /api/products` |
| `ProductService` | `getById(id)` | `GET /api/products/:id` |
| `ProductService` | `getMine()` | `GET /api/products/mine` |
| `ProductService` | `create(formData)` | `POST /api/products` |
| `ProductService` | `update(id, data)` | `PUT /api/products/:id` |
| `CooperativeService` | `getAll(params?)` | `GET /api/cooperatives` |
| `CooperativeService` | `getMine()` | `GET /api/cooperatives/me` |
| `CooperativeService` | `create(data)` | `POST /api/cooperatives` |
| `RfqService` | `submit(data)` | `POST /api/rfqs` |
| `RfqService` | `getMine()` | `GET /api/rfqs/mine` |
| `RfqService` | `getInbox()` | `GET /api/rfqs/inbox` |
| `RfqService` | `accept(id)` | `PUT /api/rfqs/:id/accept` |
| `RfqService` | `decline(id)` | `PUT /api/rfqs/:id/decline` |
| `AiService` | `generateSheet(productId)` | `POST /api/ai/generate-sheet/:id` |
| `AiService` | `getForecast(coopId)` | `GET /api/ai/forecast/:id` |
| `AiService` | `getPriceSuggestion(productId, qty)` | `GET /api/ai/price-suggestion/:id?qty=N` |
| `AiService` | `getCoopScore(coopId)` | `GET /api/ai/coop-score/:id` |

---

## Environment Variables

| Variable | Where | Required | Description |
|----------|-------|----------|-------------|
| `OPENAI_API_KEY` | Backend | **Yes** | OpenAI API key for Spring AI features |
| `JWT_SECRET` | Backend | **Yes** | Min 32-character secret for JWT signing |
| `DB_USER` | Backend | No | PostgreSQL username (default: `postgres`) |
| `DB_PASS` | Backend | No | PostgreSQL password (default: `postgres`) |
| `DB_HOST` | Backend | No | PostgreSQL host (default: `localhost`) |

Create a `.env` file at project root for Docker Compose:

```env
OPENAI_API_KEY=sk-...
JWT_SECRET=my-very-long-secret-key-for-coopmarket-app
DB_USER=postgres
DB_PASS=postgres
```

---

## Database Schema

```sql
-- V1: users
CREATE TABLE users (
  id            BIGSERIAL PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20) NOT NULL,  -- COOP | BUYER | ADMIN
  full_name     VARCHAR(255),
  phone         VARCHAR(20),
  created_at    TIMESTAMP DEFAULT NOW()
);

-- V2: cooperatives
CREATE TABLE cooperatives (
  id               BIGSERIAL PRIMARY KEY,
  user_id          BIGINT REFERENCES users(id) UNIQUE,
  name             VARCHAR(255) NOT NULL,
  region           VARCHAR(100),
  product_category VARCHAR(50),
  description      TEXT,
  certifications   TEXT,          -- stored as comma-separated string
  logo_url         VARCHAR(500),
  coop_score       INTEGER DEFAULT 0,
  verified         BOOLEAN DEFAULT FALSE,
  created_at       TIMESTAMP DEFAULT NOW()
);

-- V3: products
CREATE TABLE products (
  id             BIGSERIAL PRIMARY KEY,
  cooperative_id BIGINT REFERENCES cooperatives(id),
  name           VARCHAR(255) NOT NULL,
  category       VARCHAR(50),
  description    TEXT,
  price_per_unit NUMERIC(10,2),
  unit           VARCHAR(20),    -- L | kg | unit
  stock_qty      INTEGER DEFAULT 0,
  image_url      VARCHAR(500),
  ai_sheet_fr    TEXT,           -- AI-generated French product sheet
  ai_sheet_en    TEXT,           -- AI-generated English product sheet
  active         BOOLEAN DEFAULT TRUE,
  created_at     TIMESTAMP DEFAULT NOW()
);

-- V4: rfqs
CREATE TABLE rfqs (
  id                  BIGSERIAL PRIMARY KEY,
  buyer_id            BIGINT REFERENCES users(id),
  product_id          BIGINT REFERENCES products(id),
  quantity            INTEGER NOT NULL,
  message             TEXT,
  delivery_date       DATE,
  ai_suggested_price  NUMERIC(10,2),
  status              VARCHAR(20) DEFAULT 'PENDING',  -- PENDING | ACCEPTED | DECLINED | ORDERED
  created_at          TIMESTAMP DEFAULT NOW()
);

-- V5: orders
CREATE TABLE orders (
  id             BIGSERIAL PRIMARY KEY,
  rfq_id         BIGINT REFERENCES rfqs(id) UNIQUE,
  cooperative_id BIGINT REFERENCES cooperatives(id),
  buyer_id       BIGINT REFERENCES users(id),
  total_price    NUMERIC(10,2),
  status         VARCHAR(20) DEFAULT 'CONFIRMED',  -- CONFIRMED | SHIPPED | DELIVERED
  created_at     TIMESTAMP DEFAULT NOW()
);
```

---

## Demo Flow

The hackathon demo follows one narrative: **"Fatima's cooperative sells argan oil to a Paris restaurant — in under 5 minutes, using AI."**

**Step 1 — Cooperative onboarding**
- Register as COOP user → create Tizougarine cooperative profile → add argan oil product with basic description.

**Step 2 — AI Product Sheet**
- Go to `/coop/products` → click "Générer avec l'IA" → watch spinner → reveal polished French + English product sheets generated by GPT-4o-mini.

**Step 3 — Demand Forecast**
- Go to `/coop/ai` → view Chart.js forecast chart: 6 months actual (olive) + 3 months predicted (clay dashed) + AI insight: *"Pic de demande en novembre. Produisez +35% en septembre."*

**Step 4 — Buyer RFQ**
- Switch to buyer account → browse marketplace → find argan oil → click "Demander un devis" → type quantity 200L → watch AI price suggestion update live → submit RFQ.

**Step 5 — Coop accepts**
- Switch back to COOP → go to `/coop/rfqs` → see PENDING badge → click "Accepter" → badge turns green "ACCEPTÉ" → order auto-created.

**Step 6 — CoopScore**
- Go to `/coop/ai` → CoopScore gauge shows 72/100 → "Éligible au financement Al Amana ✓" — first time Tizougarine cooperative has a credit history.

---

## Team

Built in 24 hours for the Morocco Innovation Hackathon 2025.

**Theme:** *L'IA et l'innovation au service de la performance et de la compétitivité des entreprises et de l'économie sociale et solidaire*

---

*CoopMarket · Morocco · 2025*
