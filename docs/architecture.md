# Medipot — Architecture Documentation

## System Overview

Medipot is an AI-powered health monitoring platform with three main components:

```
┌─────────────────────────────────────────────────┐
│                   Users                          │
│   (Mobile App / Web Dashboard)                   │
└─────────┬───────────────────────┬────────────────┘
          │                       │
          ▼                       ▼
┌─────────────────┐    ┌────────────────────┐
│  React Native    │    │  Next.js Frontend  │
│  (Expo SDK 56)   │    │  (Web Dashboard)   │
└────────┬─────────┘    └────────┬───────────┘
         │                       │
         └───────────┬───────────┘
                     ▼
          ┌───────────────────┐
          │  Express.js API   │
          │  (Node.js)        │
          │  Port 5000        │
          └────────┬──────────┘
                   │
          ┌────────┴──────────┐
          │    MongoDB Atlas   │
          │   (Cloud DB)       │
          └────────────────────┘
```

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Mobile App** | React Native + Expo (SDK 56) | Primary user interface |
| **Web Frontend** | Next.js + TailwindCSS | Web dashboard |
| **API Server** | Express.js (Node.js, ESM) | REST API + WebSocket |
| **Database** | MongoDB + Mongoose | Data persistence |
| **Real-Time** | Socket.IO | Live vital updates |
| **Auth** | JWT (access + refresh tokens) | Authentication |
| **AI/ML** | TensorFlow.js + NLP Engine | Symptom triage & anomaly detection |
| **Email** | Nodemailer (Gmail SMTP) | Notifications & reports |
| **IoT** | ESP32 + MAX30102 + DS18B20 | Heart rate & temperature sensors |

## Data Models

### User
- Profile: name, email, role (patient/family)
- Health Profile: age, gender, height, weight, diseases, allergies, medications
- Emergency Contacts: name, phone, relationship
- Notification Preferences
- Onboarding status

### Vital
- Heart rate (BPM) with status
- Temperature (°F) with status
- Device info, timestamps
- Deep learning anomaly flags

### TriageHistory
- Symptoms text + follow-up answers
- Prediction: specialty, confidence, urgency
- All matched specialties

### RefreshToken
- Token string (hex)
- User reference
- TTL-based auto-expiry (7 days)

### AuditLog
- Action, resource, user
- IP, user agent, timestamp
- 90-day auto-expiry

## Security Architecture

```
┌─────────────┐
│ Client App   │
│ (Mobile/Web) │
└──────┬───────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│                API Gateway                    │
│  ┌──────────┐  ┌───────────┐  ┌───────────┐  │
│  │ Helmet   │  │ CORS      │  │ Rate      │  │
│  │ Headers  │  │ Policy    │  │ Limiter   │  │
│  └──────────┘  └───────────┘  └───────────┘  │
│  ┌──────────┐  ┌───────────┐  ┌───────────┐  │
│  │ Zod      │  │ JWT Auth  │  │ Audit     │  │
│  │ Validate │  │ Middleware │  │ Logger    │  │
│  └──────────┘  └───────────┘  └───────────┘  │
└──────────────────────────────────────────────┘
```

### Authentication Flow

1. **Register/Login** → Returns `accessToken` (15min) + `refreshToken` (7d)
2. **API Requests** → `Authorization: Bearer <accessToken>`
3. **Token Expired** → Server returns `{ tokenExpired: true }`
4. **Auto-Refresh** → Client POSTs refresh token to `/auth/refresh`
5. **Token Rotation** → Old refresh token deleted, new pair issued
6. **Logout** → All refresh tokens for user revoked

### Rate Limiting

| Endpoint | Limit | Purpose |
|----------|-------|---------|
| Global | 100 req/min/IP | DDoS protection |
| Auth (`/api/auth/*`) | 10 req/min | Brute force protection |
| Triage (`/api/triage/*`) | 20 req/min | AI abuse prevention |

### Input Validation (Zod)

All request bodies validated before processing:
- Registration: email format, password strength (8+ chars, uppercase, number)
- Login: required fields
- Triage: symptom length (5-2000 chars)
- Profile: age (1-150), height, weight ranges

## AI Pipeline

```
User Input          NLP Processing         Classification         Output
┌──────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ Symptom  │ ──▶ │ Preprocess   │ ──▶ │ Specialty    │ ──▶ │ Risk Report  │
│ Text     │     │ + N-grams    │     │ Scoring      │     │ + Urgency    │
└──────────┘     └──────────────┘     └──────────────┘     └──────────────┘
                       │                     │
                       ▼                     ▼
                 ┌──────────────┐     ┌──────────────┐
                 │ Follow-Up    │     │ Co-occurrence│
                 │ Questions    │     │ Boosting     │
                 └──────────────┘     └──────────────┘
```

### Triage Engine Components

1. **Medical Ontology**: 12 specialties with weighted keyword mappings
2. **N-gram Extraction**: Up to 4-word phrases for medical term matching
3. **Co-occurrence Boosting**: Symptom combinations increase confidence
4. **Urgency Scoring**: Critical/High/Moderate/Low based on severity keywords
5. **Follow-Up Questions**: Dynamic questions based on detected symptom categories

### Health Score Engine

Computes 0-100 score from 4 dimensions:
- **Vitals** (30pts): Heart rate and temperature normality
- **Triage History** (25pts): Recent urgency levels
- **Health Profile** (25pts): BMI, existing conditions, age
- **Activity** (20pts): Monitoring frequency, triage usage

## AWS Production Architecture (Planned)

| Service | Purpose |
|---------|---------|
| **ECS/Fargate** | Container hosting for API |
| **DocumentDB** | MongoDB-compatible managed DB |
| **CloudFront** | CDN for web frontend |
| **WAF** | Web Application Firewall |
| **API Gateway** | API management + throttling |
| **SES** | Email delivery (replacing Gmail SMTP) |
| **CloudWatch** | Monitoring + alerting |
| **S3** | Static assets + report storage |
| **SageMaker** | Future ML model deployment |

## API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login |
| POST | `/api/auth/refresh` | No | Refresh access token |
| POST | `/api/auth/logout` | Yes | Revoke all sessions |
| GET | `/api/auth/profile` | Yes | Get user profile |
| PUT | `/api/auth/profile` | Yes | Update health profile |
| PUT | `/api/auth/onboarding` | Yes | Mark onboarding complete |

### Health
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health/vitals` | Yes | Latest vital reading |
| GET | `/api/health/vitals/history` | Yes | Historical vitals |
| GET | `/api/health/vitals/forecast` | Yes | Vital predictions |
| GET | `/api/health/score` | Yes | Health score |
| POST | `/api/health/vitals` | No* | ESP32 sensor data |

### Triage
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/triage/analyze` | Yes | Analyze symptoms |
| POST | `/api/triage/followup` | Yes | Get follow-up questions |
| GET | `/api/triage/history` | Yes | Triage history |

### Emergency
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/emergency/trigger` | Yes | Trigger SOS |
| GET | `/api/emergency/contacts` | Yes | Get contacts |
| PUT | `/api/emergency/contacts` | Yes | Update contacts |
