# Medipot — Data Flow Documentation

## 1. User Registration Flow

```
Mobile App                    Backend API                     MongoDB
─────────                    ───────────                     ───────

1. User fills               2. POST /api/auth/register
   register form   ──────▶    - Validate (Zod)
                               - Check email uniqueness
                               - Hash password (bcrypt)
                               - Create User document  ──────▶ users collection
                               - Seed 50 vital readings ─────▶ vitals collection
                               - Generate access token (15m)
                               - Generate refresh token (7d) ─▶ refreshtokens collection
                               - Log audit event ────────────▶ auditlogs collection
                               - Send welcome email (async)

3. Receive tokens  ◀────── 4. Return {user, token, refreshToken}
   Store in SecureStore

5. Navigate to onboarding
   (Welcome → Features → Privacy)

6. Fill health profile     7. PUT /api/auth/profile
                    ──────▶   - Update healthProfile ────────▶ users.healthProfile

8. Complete onboarding     9. PUT /api/auth/onboarding
                    ──────▶   - Set onboardingComplete=true ─▶ users.onboardingComplete

10. Navigate to Dashboard
```

## 2. Symptom Triage Flow (3-Step Wizard)

```
Mobile App                    Backend API                     MongoDB
─────────                    ───────────                     ───────

STEP 1: Symptom Selection
─────────────────────────
1. User selects symptom
   chips + free text

2. Tap "Continue"          3. POST /api/triage/followup
                    ──────▶   - Analyze symptom text
                               - Match against trigger keywords
                               - Generate relevant questions

4. Receive questions ◀──── 5. Return {questions: [...]}

STEP 2: Follow-Up Questions
───────────────────────────
6. User answers questions
   (radio/chip selection)

7. Tap "Get Report"        8. POST /api/triage/analyze
                    ──────▶   - Validate (Zod: 5-2000 chars)
                               - Enrich symptoms with follow-up answers
                               - Run NLP triage engine:
                                 a. Preprocess text (lowercase, clean)
                                 b. Extract n-grams (1-4 word phrases)
                                 c. Score 12 medical specialties
                                 d. Apply co-occurrence boosting
                                 e. Determine urgency level
                                 f. Generate recommendation
                               - Save to history ────────────▶ triagehistories collection
                               - Log audit event ────────────▶ auditlogs collection

9. Receive report  ◀────── 10. Return {
                                primarySpecialty,
                                allSpecialties,
                                urgency,
                                recommendation,
                                disclaimer
                              }

STEP 3: Risk Report
───────────────────
11. Display:
    - Urgency level (Critical/High/Moderate/Low)
    - Recommended specialty + confidence %
    - Other possible specialties
    - Personalized recommendation
    - Medical disclaimer
```

## 3. Health Score Computation Flow

```
Dashboard Screen              Backend API                     MongoDB
────────────────              ───────────                     ───────

1. Dashboard loads           2. GET /api/health/score
                    ──────▶   - Fetch user profile ◀──────── users collection
                               - Fetch last 30 vitals ◀───── vitals collection
                               - Fetch last 10 triage ◀───── triagehistories collection
                               - Compute score:
                                 • Vitals (0-30): HR/temp normality
                                 • Triage (0-25): urgency penalties
                                 • Profile (0-25): BMI, conditions
                                 • Activity (0-20): engagement

3. Receive score   ◀────── 4. Return {
                                score: 85,
                                riskLevel: "low",
                                breakdown: {...},
                                factors: [...]
                              }

5. Render:
   - Animated SVG score ring
   - Risk badge (🟢/🟡/🔴)
   - Score breakdown
```

## 4. Emergency SOS Flow

```
Emergency Screen              Backend API                     External
────────────────              ───────────                     ────────

1. User taps SOS button
   (confirmation dialog)

2. Confirm SOS             3. POST /api/emergency/trigger
                    ──────▶   - Load user + contacts
                               - Log emergency event ────────▶ auditlogs
                               - (Production: send SMS/email
                                  to all emergency contacts)

4. "SOS SENT" feedback ◀── 5. Return {contactsNotified, timestamp}

6. Call Ambulance button
   ──────▶ Linking.openURL('tel:911') ──────▶ Phone Dialer

7. Contact cards
   ──────▶ Linking.openURL('tel:XXX') ──────▶ Phone Dialer
```

## 5. Token Refresh Flow

```
Mobile App                    Backend API                     MongoDB
─────────                    ───────────                     ───────

1. API call with          2. Returns 401
   expired access token ──▶  { tokenExpired: true }

3. Axios interceptor       4. POST /api/auth/refresh
   catches 401    ──────▶    - Find refresh token ◀────────── refreshtokens
                              - Verify not expired
                              - Delete old token ────────────▶ refreshtokens (delete)
                              - Generate new access token
                              - Generate new refresh token ──▶ refreshtokens (create)

5. Store new tokens ◀───── 6. Return {token, refreshToken}

7. Retry original
   request with
   new access token

(If refresh fails: clear all tokens, redirect to Login)
```

## 6. Real-Time Vitals Flow (AWS IoT Pipeline)

```
ESP32 Device                  AWS Cloud                       Backend + Clients
────────────                  ─────────                       ────────────────

1. Sensor reads:             2. MQTT Publish
   - MAX30102 (HR)   ──MQTT──▶  Topic: medipot/vitals/{userId}
   - DS18B20 (Temp)             ──▶ AWS IoT Core
                                    │
                               3. IoT Rule triggers Lambda
                                    │
                               4. Lambda function:
                                  - Validate reading
                                  - Determine status (normal/warning/critical)
                                  - Write to DynamoDB ──────▶ medipot-vitals table
                                  - If critical:
                                    POST webhook ──────────▶ Backend API
                                                              │
5. Backend webhook:                                           │
   - Create Alert ─────────────────────────────────────────▶ MongoDB (alerts)
   - WebSocket broadcast ──────▶ Socket.IO: 'vital-update' ─▶ Flutter App
                                 Socket.IO: 'vital-alert'  ─▶ Flutter App

6. Flutter Dashboard loads:
   GET /api/health/vitals ──▶ Express.js ──▶ DynamoDB query ──▶ JSON response
```

### Fallback: Direct HTTP Path (Local Development)

```
ESP32 Device                  Backend API                     MongoDB + Clients
────────────                  ───────────                     ────────────────

1. Sensor reads:             2. POST /api/health/vitals
   - MAX30102 (HR)   ──────▶   - Validate reading
   - DS18B20 (Temp)            - Determine status (normal/warning/critical)
                                - Run anomaly detection (TF.js autoencoder)
                                - Save to DB ────────────────▶ vitals collection

3. WebSocket broadcast
   ──────▶ Socket.IO: 'vital-update' ──────▶ Dashboard (real-time update)
```

### Data Source Toggle

Set `VITALS_SOURCE` in `.env`:
- `mongodb` — Uses simulated data, saved to MongoDB (default for local dev)
- `dynamodb` — Uses real ESP32 data from DynamoDB (production)
