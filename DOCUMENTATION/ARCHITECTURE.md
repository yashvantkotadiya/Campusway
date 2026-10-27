# Campusway — System Architecture & Data Flow

## 1. High-Level System Architecture

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (React.js + Vite)"]
        UI["React UI (Pages & Components)"]
        Router["React Router DOM (Public & Guarded)"]
        Context["AuthContext & ToastContext"]
        APIClient["API Client (Fetch Interceptors)"]
    end

    subgraph SecurityLayer ["Security & Routing (Express.js)"]
        Helmet["Helmet HTTP Headers"]
        CORS["CORS Origin Validator"]
        RateLimit["Rate Limiter (express-rate-limit)"]
        AuthMiddleware["JWT Authentication Middleware"]
        RoleGuard["Role & Ownership Guards"]
        Multer["Multer Resume Upload Engine"]
    end

    subgraph BusinessLogic ["Controller & Service Layer"]
        AuthCtrl["Auth Controller"]
        JobCtrl["Job Controller"]
        AppCtrl["Application Controller"]
        ProfCtrl["Profile Controller"]
        AdminCtrl["Admin Governance Controller"]
        AuditUtil["Security Audit Logger"]
    end

    subgraph DataPersistence ["Data Persistence (MongoDB 8.0)"]
        MongooseODM["Mongoose ODM Models"]
        UserCol[("Users Collection")]
        JobCol[("Jobs Collection")]
        AppCol[("Applications Collection")]
        ProfCol[("Profiles Collection")]
        AuditCol[("AuditLogs Collection")]
    end

    UI --> Router
    Router --> Context
    Context --> APIClient
    APIClient -->|HTTP / JSON / Bearer JWT| Helmet
    Helmet --> CORS
    CORS --> RateLimit
    RateLimit --> AuthMiddleware
    AuthMiddleware --> RoleGuard
    RoleGuard --> Multer
    Multer --> BusinessLogic
    BusinessLogic --> AuditUtil
    BusinessLogic --> MongooseODM
    MongooseODM --> DataPersistence
```

---

## 2. Request-Response Pipeline

1. **User Action (React Client):** The user interacts with form inputs or buttons (e.g. applying to a job, posting a new listing, or updating candidate status).
2. **Context & Token Attachment:** `api.js` automatically retrieves the signed JWT token from secure local storage and attaches it as `Authorization: Bearer <token>`.
3. **HTTP Transport & Proxy:** In development, Vite reverse-proxies `/api` calls to `http://localhost:5000`. In production, a unified reverse-proxy handles TLS and routing.
4. **Security Filters:**
   - **Helmet:** Sets hardened headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, Content Security Policy).
   - **CORS:** Confirms `Origin` against whitelisted development and production client URLs.
   - **Rate Limiting:** Protects sensitive routes against brute-force attacks.
5. **Authentication Verification:** `authenticate` decodes the JWT, verifies cryptographic signatures with `process.env.JWT_SECRET`, checks token expiration, and looks up the user account in MongoDB to ensure `isActive === true`.
6. **Authorization & Ownership Gate:**
   - `requireRoles('recruiter', 'admin')` denies students access to recruiter actions.
   - **Resource Ownership:** Controllers query whether `job.recruiter.toString() === req.user.id` or `application.student.toString() === req.user.id`, returning `403 Forbidden` if cross-account access is attempted.
7. **Database Execution & Indexes:** Mongoose queries execute against MongoDB with compound indexes (e.g. `{ job: 1, student: 1 }` unique compound index).
8. **Audit Trail Logging:** All mutation operations asynchronously write an immutable record to the `AuditLog` collection.
9. **Standardized Response:** Responses return uniform schemas (`{ success: true, message, data, meta }`) or error payloads (`{ success: false, message, errors }`).
