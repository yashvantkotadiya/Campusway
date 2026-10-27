# Campusway — Application Security Architecture & Threat Model

## 1. Threat Model & OWASP Top 10 Alignments

| OWASP Vulnerability Category | Potential Risk in Job Portal | Campusway Implemented Controls | Residual Risk & Production Hardening |
| :--- | :--- | :--- | :--- |
| **A01: Broken Access Control** | Recruiters modifying other recruiters' jobs; students accessing others' applications. | Strict role guards (`requireRoles`) plus granular resource ownership verification (`job.recruiter === req.user.id`). | Enforce automated regression authorization suites in CI/CD. |
| **A02: Cryptographic Failures** | Weak password hashing; cleartext password leaks in queries. | Passwords hashed using `bcryptjs` (12 rounds). `select: false` on Mongoose schema prevents leaking hashes in API responses. | Require minimum 12-character passwords in production policy. |
| **A03: Injection (NoSQL)** | Manipulating query parameters (e.g. `{ "$gt": "" }`) to bypass authentication. | Mongoose strict schema casting, explicit field destructuring, parameter sanitization, and generic login failure messages. | Enforce WAF rules to inspect HTTP request bodies. |
| **A04: Insecure Design** | Duplicate applications causing recruiter spam and race conditions. | Compound unique index `{ job: 1, student: 1 }` in MongoDB ensures duplicate prevention even under concurrent requests. | Implement idempotency keys for distributed environments. |
| **A05: Security Misconfiguration** | Leaking stack traces or server version headers. | Helmet security headers enabled. Custom centralized error handler suppresses internal stack traces in production. | Disable debug modes in cloud containers. |
| **A06: Vulnerable Components** | Outdated npm packages. | Packages audited and pinned. Minimal lightweight dependency tree used. | Run `npm audit` in CI/CD pipeline. |
| **A07: Identification & Auth Failures** | Credential stuffing and brute-force password guessing. | `express-rate-limit` rate limiter on `/api/auth/*` (100 req / 15 min). Stateless JWT with configurable expiration (`7d`). | Implement account lockout after 5 consecutive failed attempts. |
| **A08: Software & Data Integrity** | Malicious file upload (executables, shell scripts pretending to be resumes). | Multer file filter allows only `application/pdf`, `.doc`, `.docx`. File size capped at 5MB. Stored with randomized filenames. | Connect ClamAV or VirusTotal API for virus scanning in production. |
| **A09: Security Logging & Monitoring** | Undetected administrative actions or suspicious logins. | Dedicated `AuditLog` collection capturing action, user email, role, IP address, user agent, and timestamp. | Stream audit logs to cloud SIEM (e.g. Datadog, AWS CloudWatch). |
| **A10: Server-Side Request Forgery** | Malicious URLs fetched by server. | The backend does not perform external server-side fetches based on user input. | Maintain zero outbound HTTP fetch surface. |

---

## 2. Authentication & Session Strategy Trade-Offs

- **Approach Chosen:** Bearer JSON Web Tokens (JWT) signed with HMAC-SHA256 (`process.env.JWT_SECRET`).
- **Token Storage:** Stored in the browser client memory and synchronized to `localStorage` for session persistence across page refreshes.
- **Trade-off Analysis:**
  - *Advantage:* Complete statelessness allowing seamless horizontal scaling without shared session stores (like Redis) during college project demonstrations and viva testing.
  - *Risk:* Tokens in `localStorage` are accessible if an XSS vulnerability exists on the domain.
  - *Mitigation:* Zero third-party scripts loaded; strict Content Security Policy and sanitized HTML rendering. For enterprise production, migrating to HttpOnly SameSite=Strict cookies with anti-CSRF double-submit cookies is recommended.
