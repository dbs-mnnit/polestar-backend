# PoleStar Backend – AI Marketing Automation Engine

PoleStar is a highly scalable, enterprise-grade backend for an AI-driven marketing automation platform. Designed to handle millions of campaign messages daily, it features an event-driven architecture, queue-based processing, and horizontal scalability.

## 🚀 Key Features

- **Multi-Channel Campaigns**: Support for Email, SMS, and WhatsApp.
- **High-Scale Processing**: Utilizes BullMQ for batch processing and parallel worker execution.
- **Enterprise Credits System**: Real-time credit reservation and consumption logic.
- **Subscription Management**: Tiered billing plans (Free, Starter, Pro, Enterprise).
- **Advanced Analytics**: Aggregated real-time metrics for campaign performance.
- **Bulk Customer Imports**: Efficient CSV parsing for large audience segments.
- **Secure Architecture**: JWT-based auth, Role-Based Access Control (RBAC), and rate limiting.

## 🛠️ Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Queues & Caching**: Redis + BullMQ
- **Logging**: Pino
- **Validation**: Zod
- **Email**: SMTP / Nodemailer (Swappable Strategy)
- **SMS/WhatsApp**: Twilio (Swappable Strategy)

## 📁 Architecture

The project follows **Clean Architecture** and **Domain-Driven Design (DDD)** principles:

```text
src
├── core        # Infrastructure (Database, Queue, Logger, Cache)
├── modules     # Domain logic (Auth, Business, Campaigns, Analytics, etc.)
├── workers     # Async queue consumers (Dispatcher, Sender, Analytics)
├── middlewares # Auth, Error handling, Validation
└── providers   # External service integrations (Email, SMS, WhatsApp)
```

## ⚙️ Setup & Installation

### 1. Prerequisites
- Node.js (v18+)
- MongoDB
- Redis

### 2. Environment Configuration
Copy the `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run the Application

**Run All Services (Recommended):**
```bash
npm run dev:all
```

**Run Separately (Optional):**
```bash
# API Server
npm run dev

# Workers
npm run worker:dispatcher
npm run worker:sender
npm run worker:analytics
```

**Production Build:**
```bash
npm run build
npm start
```

## 📮 API Endpoints

- `POST /api/v1/auth/signup` - Create account
- `POST /api/v1/business` - Setup business profile
- `POST /api/v1/customers/bulk-upload` - Upload audience
- `POST /api/v1/campaigns` - Create marketing campaign
- `POST /api/v1/campaigns/:id/launch` - Start dispatching
- `GET /api/v1/analytics/overview` - Platform metrics
