# Medipot — Production Deployment Guide

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Folder Structure](#folder-structure)
3. [Database Schema](#database-schema)
4. [API Documentation](#api-documentation)
5. [AWS Deployment](#aws-deployment)
6. [CI/CD Pipeline](#cicd-pipeline)
7. [Security Checklist](#security-checklist)
8. [Environment Variables](#environment-variables)

---

## System Architecture

```
┌──────────────────┐     ┌──────────────────┐
│  React Native    │     │  React Web App   │
│  Mobile App      │     │  (Next.js)       │
│  (iOS/Android)   │     │  Port 3000       │
└────────┬─────────┘     └────────┬─────────┘
         │                        │
         │    HTTPS / JWT Auth    │
         └──────────┬─────────────┘
                    │
            ┌───────▼────────┐
            │   Nginx        │
            │   Reverse      │
            │   Proxy (443)  │
            └───────┬────────┘
                    │
            ┌───────▼────────┐
            │  Node.js +     │
            │  Express API   │
            │  Port 5000     │
            │                │
            │  - JWT Auth    │
            │  - bcrypt      │
            │  - Rate Limit  │
            │  - Validation  │
            │  - WebSocket   │
            └───────┬────────┘
                    │
         ┌──────────┼──────────┐
         │          │          │
    ┌────▼────┐ ┌───▼───┐ ┌───▼────┐
    │MongoDB  │ │Gmail  │ │AWS     │
    │Atlas    │ │SMTP   │ │Services│
    │(Cloud)  │ │(OTP)  │ │(S3,SES)│
    └─────────┘ └───────┘ └────────┘
```

**Key Security Rule**: Mobile app and web app NEVER connect directly to MongoDB. All data flows through the backend API with JWT authentication.

---

## Folder Structure

```
medipot/
├── backend/                      # Node.js + Express API
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js             # MongoDB Atlas connection
│   │   │   └── socket.js         # WebSocket (Socket.IO)
│   │   ├── controllers/
│   │   │   ├── authController.js       # Register, Login, OTP, Reset
│   │   │   ├── healthController.js     # Vitals CRUD + forecasting
│   │   │   ├── alertController.js      # Health alerts
│   │   │   ├── emergencyController.js  # SOS system
│   │   │   ├── notificationController.js
│   │   │   ├── triageController.js     # AI triage
│   │   │   ├── reportController.js     # Health reports
│   │   │   └── healthScoreController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js  # JWT verification
│   │   │   ├── rateLimiter.js     # Brute-force protection
│   │   │   ├── validate.js        # Zod schema validation
│   │   │   ├── auditLogger.js     # Action audit trail
│   │   │   └── errorHandler.js    # Global error handler
│   │   ├── models/
│   │   │   ├── User.js           # User + health profile
│   │   │   ├── Vital.js          # Heart rate + temperature
│   │   │   ├── Alert.js          # Health alerts
│   │   │   ├── Otp.js            # OTP codes (hashed)
│   │   │   ├── RefreshToken.js   # JWT refresh tokens
│   │   │   ├── Notification.js   # In-app notifications
│   │   │   ├── AuditLog.js       # Audit trail
│   │   │   ├── TriageHistory.js  # AI triage results
│   │   │   └── ForecastSnapshot.js
│   │   ├── routes/
│   │   │   ├── auth.js           # /api/auth/*
│   │   │   ├── health.js         # /api/health/*
│   │   │   ├── alerts.js         # /api/alerts/*
│   │   │   ├── emergency.js      # /api/emergency/*
│   │   │   ├── notifications.js  # /api/notifications/*
│   │   │   ├── triage.js         # /api/triage/*
│   │   │   └── reports.js        # /api/reports/*
│   │   ├── utils/
│   │   │   ├── emailService.js   # Gmail SMTP + templates
│   │   │   └── vitals.js         # Vital sign utilities
│   │   └── server.js             # Express app entry point
│   ├── .env                      # Environment variables
│   ├── Dockerfile                # Production Docker build
│   ├── nginx.conf                # Nginx reverse proxy
│   └── package.json
│
├── frontend/                     # React Web App (Next.js)
│   ├── src/
│   │   ├── app/                  # Next.js App Router pages
│   │   │   ├── login/page.js
│   │   │   ├── register/page.js
│   │   │   ├── dashboard/page.js
│   │   │   └── ...
│   │   ├── components/           # React components
│   │   └── lib/                  # Auth context, utilities
│   └── package.json
│
├── medipot-mobile/               # React Native Mobile App
│   ├── src/
│   │   ├── screens/
│   │   │   ├── LoginScreen.js
│   │   │   ├── RegisterScreen.js
│   │   │   ├── OtpVerifyScreen.js
│   │   │   ├── ForgotPasswordScreen.js
│   │   │   ├── ResetPasswordScreen.js
│   │   │   ├── DashboardScreen.js
│   │   │   ├── AlertsScreen.js
│   │   │   ├── EmergencyScreen.js
│   │   │   ├── ProfileScreen.js
│   │   │   ├── TriageScreen.js
│   │   │   └── HistoryScreen.js
│   │   ├── components/           # Reusable UI components
│   │   ├── navigation/           # React Navigation setup
│   │   ├── services/api.js       # Axios API client
│   │   ├── store/AuthContext.js  # Auth state management
│   │   ├── utils/storage.js      # Cross-platform storage
│   │   └── constants/config.js   # API URL + theme
│   └── package.json
│
├── docker-compose.yml            # Production orchestration
└── DEPLOYMENT.md                 # This file
```

---

## Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  name: String,              // Full name
  email: String,             // Unique, indexed
  phone: String,             // Optional
  password: String,          // bcrypt hashed
  role: "patient" | "family",
  isVerified: Boolean,       // Email verification status
  loginAttempts: Number,     // Failed login counter
  lockedUntil: Date,         // Account lockout timestamp
  condition: String,         // Medical condition
  healthProfile: {
    age: Number,
    gender: "male" | "female" | "other",
    height: Number,          // cm
    weight: Number,          // kg
    existingDiseases: [String],
    allergies: [String],
    currentMedications: [String]
  },
  onboardingComplete: Boolean,
  emergencyContacts: [{
    name: String,
    phone: String,
    relationship: String
  }],
  notificationPreferences: {
    emailAlerts: Boolean,
    alertTypes: { critical, warning, normal },
    dailyReport: Boolean,
    sosNotifications: Boolean
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Vital Collection (Health Records)
```javascript
{
  _id: ObjectId,
  userId: ObjectId,          // Ref: User
  heartRate: {
    value: Number,           // BPM
    unit: "BPM",
    status: "normal" | "warning" | "critical",
    sensor: "MAX30102"
  },
  temperature: {
    value: Number,           // °F
    unit: "°F",
    status: "normal" | "warning" | "critical",
    sensor: "DS18B20"
  },
  deviceId: String,          // e.g. "esp32-001"
  deviceConnected: Boolean,
  timestamp: Date            // Indexed: userId + timestamp
}
```

### Alert Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  type: "critical" | "warning" | "normal",
  title: String,
  message: String,
  status: "active" | "dismissed",
  timestamp: Date
}
```

### OTP Collection
```javascript
{
  _id: ObjectId,
  userId: String,
  otpCode: String,           // bcrypt hashed
  purpose: "verification" | "reset",
  expiresAt: Date,           // 10 minutes
  attempts: Number,          // Max 5
  createdAt: Date
}
```

### RefreshToken Collection
```javascript
{
  _id: ObjectId,
  token: String,             // crypto.randomBytes(40)
  userId: ObjectId,
  expiresAt: Date,           // 7 days, TTL auto-delete
  createdAt: Date
}
```

### Notification Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  title: String,
  body: String,
  type: "info" | "warning" | "critical" | "system",
  readStatus: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

---

## API Documentation

### Authentication APIs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register + send OTP email |
| POST | `/api/auth/verify-email` | ❌ | Verify OTP, activate account |
| POST | `/api/auth/resend-otp` | ❌ | Resend verification/reset OTP |
| POST | `/api/auth/login` | ❌ | Login (checks verified + lockout) |
| POST | `/api/auth/forgot-password` | ❌ | Send password reset OTP |
| POST | `/api/auth/reset-password` | ❌ | Reset password with OTP |
| POST | `/api/auth/refresh` | ❌ | Refresh access token |
| POST | `/api/auth/logout` | ✅ | Revoke all sessions |
| GET | `/api/auth/profile` | ✅ | Get user profile |
| PUT | `/api/auth/profile` | ✅ | Update health profile |
| PUT | `/api/auth/onboarding` | ✅ | Complete onboarding |

### Health Monitoring APIs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health/vitals/latest` | ✅ | Latest vital readings |
| GET | `/api/health/vitals/history` | ✅ | Historical readings (paginated) |
| POST | `/api/health/vitals` | ✅ | Store new vital reading |
| GET | `/api/health/vitals/forecast` | ✅ | AI health forecasting |
| GET | `/api/health/score` | ✅ | Calculate health score |

### Alert APIs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/alerts` | ✅ | Get all user alerts |
| PUT | `/api/alerts/:id/dismiss` | ✅ | Dismiss an alert |

### Emergency APIs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/emergency/sos` | ✅ | Trigger SOS emergency |
| GET | `/api/emergency/contacts` | ✅ | Get emergency contacts |
| POST | `/api/emergency/contacts` | ✅ | Add emergency contact |

### Notification APIs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/notifications` | ✅ | Get all notifications |
| PUT | `/api/notifications/:id/read` | ✅ | Mark as read |
| PUT | `/api/notifications/preferences` | ✅ | Update preferences |

### Example: Register API

**Request:**
```json
POST /api/auth/register
Content-Type: application/json

{
  "name": "Arpit Katiyar",
  "email": "arpit@gmail.com",
  "password": "Secure@1234",
  "role": "patient",
  "condition": "asthma"
}
```

**Response (201):**
```json
{
  "message": "Account created. Verification OTP sent to your email.",
  "userId": "6652a3f1b2c4d5e6f7a8b9c0",
  "email": "arpit@gmail.com"
}
```

### Example: Login API

**Request:**
```json
POST /api/auth/login
Content-Type: application/json

{
  "email": "arpit@gmail.com",
  "password": "Secure@1234"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "6652a3f1b2c4d5e6f7a8b9c0",
    "name": "Arpit Katiyar",
    "email": "arpit@gmail.com",
    "role": "patient",
    "onboardingComplete": false
  },
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "a1b2c3d4e5f6...",
  "message": "Login successful"
}
```

**Error Response (403 — unverified):**
```json
{
  "error": "Please verify your email before logging in.",
  "needsVerification": true,
  "userId": "6652a3f1b2c4d5e6f7a8b9c0"
}
```

**Error Response (423 — locked):**
```json
{
  "error": "Account locked. Try again in 15 minute(s).",
  "accountLocked": true,
  "lockedUntil": "2026-06-18T10:00:00.000Z"
}
```

---

## AWS Deployment

### Prerequisites
- AWS Account with IAM credentials
- Domain name (optional, for Route53)
- MongoDB Atlas cluster (already configured)
- Gmail App Password (already configured)

### Step 1: Launch EC2 Instance

```bash
# Use Amazon Linux 2023 or Ubuntu 22.04
# Instance type: t3.small (2 vCPU, 2GB RAM) minimum
# Security Group: Allow ports 22 (SSH), 80 (HTTP), 443 (HTTPS)
```

### Step 2: Install Dependencies on EC2

```bash
# Update system
sudo yum update -y   # Amazon Linux
# OR
sudo apt update && sudo apt upgrade -y   # Ubuntu

# Install Docker
sudo yum install docker -y
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ec2-user

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Git
sudo yum install git -y
```

### Step 3: Deploy Application

```bash
# Clone repository
git clone https://github.com/your-repo/medipot.git
cd medipot

# Create .env file for backend
cat > backend/.env << 'EOF'
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://your-domain.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/medipot?retryWrites=true&w=majority
JWT_SECRET=your-production-secret-key-min-32-chars
JWT_EXPIRES_IN=7d
EOF

# Start services
docker-compose up -d

# Check logs
docker-compose logs -f backend
```

### Step 4: SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo yum install certbot -y

# Generate certificate
sudo certbot certonly --standalone -d your-domain.com

# Copy certificates
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem ./ssl/
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem ./ssl/

# Restart Nginx
docker-compose restart nginx

# Auto-renew (cron)
echo "0 3 * * * certbot renew --quiet" | sudo crontab -
```

### Step 5: Frontend Deployment (S3 + CloudFront)

```bash
# Build React frontend
cd frontend
npm run build

# Upload to S3
aws s3 sync out/ s3://medipot-frontend/ --delete

# Create CloudFront distribution pointing to S3 bucket
# Set custom domain + SSL certificate via ACM
```

### Step 6: Route53 DNS

```
A Record:     api.medipot.com → EC2 Elastic IP
CNAME Record: medipot.com     → CloudFront distribution
```

### Step 7: CloudWatch Monitoring

```bash
# Install CloudWatch agent on EC2
sudo yum install amazon-cloudwatch-agent -y

# Monitor: CPU, Memory, Disk, Network
# Set alarms for: CPU > 80%, Memory > 85%, Disk > 90%
```

---

## CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy Medipot

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to EC2
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.EC2_HOST }}
          username: ec2-user
          key: ${{ secrets.EC2_SSH_KEY }}
          script: |
            cd medipot
            git pull origin main
            docker-compose build
            docker-compose up -d
            docker-compose logs --tail=20 backend
```

---

## Security Checklist

| # | Requirement | Status | Implementation |
|---|-------------|--------|----------------|
| 1 | MongoDB URI only on backend | ✅ | `.env` file, never exposed to frontend/mobile |
| 2 | Passwords hashed (bcrypt) | ✅ | `bcrypt.genSalt(10)` + `bcrypt.hash()` |
| 3 | JWT authentication | ✅ | 15min access token + 7-day refresh token rotation |
| 4 | HTTPS only | ✅ | Nginx SSL + HSTS header |
| 5 | Rate limiting | ✅ | `express-rate-limit` — 100/min global, 100/min auth |
| 6 | Input validation | ✅ | Zod schemas on all endpoints |
| 7 | Environment variables | ✅ | `dotenv` — secrets never hardcoded |
| 8 | Account lockout | ✅ | 5 failed logins = 15min lock |
| 9 | OTP security | ✅ | bcrypt-hashed, 10min expiry, 5 attempt limit |
| 10 | Email verification | ✅ | Account inactive until OTP verified |
| 11 | Session invalidation | ✅ | All tokens revoked on password reset |
| 12 | Security headers | ✅ | Helmet.js + Nginx (X-Frame, HSTS, CSP) |
| 13 | CORS restriction | ✅ | Whitelist-only origins |
| 14 | Audit logging | ✅ | All auth actions logged |
| 15 | Non-root Docker | ✅ | `medipot` user in Dockerfile |

---

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Environment mode | `production` |
| `FRONTEND_URL` | Web app URL (CORS) | `https://medipot.com` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `JWT_SECRET` | JWT signing secret (min 32 chars) | `your-secret-key` |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `SMTP_USER` | Gmail address for OTP | `you@gmail.com` |
| `SMTP_PASS` | Gmail App Password | `xxxx xxxx xxxx xxxx` |
