# Database Design — Nivaro

**Date:** 2026-12-14  
**Database Engine:** PostgreSQL  
**ORM:** Prisma (versioned migrations via `prisma migrate`; schema file deferred to implementation phase)

---

## 1. Multi-Tenancy & Isolation Rules

- Every tenant-owned table carries `organizationId` (direct foreign key or verified join through `Audit`/`Organization`).
- All application queries **must** include `where: { organizationId }` derived from the authenticated server session.
- Soft-deleted or disconnected social accounts preserve historical `Audit` snapshots for audit-history integrity.

---

## 2. Entity Specifications

### 2.1 `User`
- **Purpose:** Represents an authenticated human user account.
- **Key Fields:** `id` (UUID/CUID), `email`, `name`, `passwordHash` (nullable if OAuth-only later), `emailVerifiedAt`, `createdAt`, `updatedAt`.
- **Relationships:** Has many `Membership`s, `ActivityLog`s, and `Audit`s (as `triggeredByUserId`).
- **Unique Constraints:** `UNIQUE(email)`.
- **Indexes:** `INDEX(email)`.
- **Tenant Isolation:** Global identity; access to tenant data is mediated strictly through `Membership`.

### 2.2 `Organization`
- **Purpose:** Isolated tenant workspace (business, brand, or agency workspace).
- **Key Fields:** `id`, `name`, `slug`, `planTier` (default `FREE`), `createdAt`, `updatedAt`.
- **Relationships:** Has many `Membership`s, `MetaConnection`s, `SocialAccount`s, `Audit`s, `ActivityLog`s.
- **Unique Constraints:** `UNIQUE(slug)`.
- **Indexes:** `INDEX(slug)`.
- **Tenant Isolation:** Root tenant boundary.

### 2.3 `Membership`
- **Purpose:** Maps a `User` to an `Organization` with role-based permissions.
- **Key Fields:** `id`, `organizationId`, `userId`, `role` (`OWNER` | `ADMIN` | `MEMBER`), `createdAt`.
- **Relationships:** Belongs to `Organization` and `User`.
- **Unique Constraints:** `UNIQUE(organizationId, userId)`.
- **Indexes:** `INDEX(userId)`, `INDEX(organizationId)`.
- **Tenant Isolation:** Scoped by `organizationId` + `userId` on every authenticated request.

### 2.4 `MetaConnection`
- **Purpose:** Stores an organization's encrypted Meta OAuth credentials and connection health.
- **Key Fields:** `id`, `organizationId`, `connectedByUserId`, `metaUserId`, `encryptedUserToken`, `tokenIv`, `tokenAuthTag`, `scopes` (string array), `status` (`ACTIVE` | `REAUTH_REQUIRED` | `REVOKED`), `expiresAt`, `createdAt`, `updatedAt`.
- **Relationships:** Belongs to `Organization`; has many `SocialAccount`s.
- **Unique Constraints:** `UNIQUE(organizationId, metaUserId)`.
- **Indexes:** `INDEX(organizationId, status)`.
- **Tenant Isolation:** `organizationId` required; encrypted token fields are never selected in general API responses.

### 2.5 `SocialAccount`
- **Purpose:** Authorized Facebook Page and/or linked Instagram Professional account selected for auditing.
- **Key Fields:** `id`, `organizationId`, `metaConnectionId`, `platform` (`FACEBOOK_PAGE` | `INSTAGRAM_PROFESSIONAL`), `externalAccountId`, `linkedPageId` (nullable, for IG→Page link), `displayName`, `username`, `encryptedPageToken` (nullable), `pageTokenIv`, `pageTokenAuthTag`, `isActive`, `lastSyncedAt`, `createdAt`, `updatedAt`.
- **Relationships:** Belongs to `Organization` and `MetaConnection`; has many `Audit`s.
- **Unique Constraints:** `UNIQUE(organizationId, platform, externalAccountId)`.
- **Indexes:** `INDEX(organizationId, isActive)`, `INDEX(metaConnectionId)`.
- **Tenant Isolation:** Strictly scoped by `organizationId`.

### 2.6 `Audit`
- **Purpose:** Represents a single point-in-time marketing audit execution for a `SocialAccount`.
- **Key Fields:** `id`, `organizationId`, `socialAccountId`, `triggeredByUserId`, `status` (`PENDING` | `COLLECTING` | `SCORING` | `ANALYZING` | `COMPLETED` | `COMPLETED_WITHOUT_AI` | `FAILED`), `windowStart`, `windowEnd`, `postsAnalyzedCount`, `overallScore` (nullable int 0–100), `executiveSummary` (nullable text), `aiModel` (nullable), `aiInputTokens`, `aiOutputTokens`, `errorCode`, `errorMessage`, `startedAt`, `completedAt`, `createdAt`.
- **Relationships:** Belongs to `Organization` and `SocialAccount`; has many `AuditMetric`s, `AuditScore`s, `AuditRecommendation`s.
- **Unique Constraints:** None (multiple historical audits per account allowed).
- **Indexes:** `INDEX(organizationId, createdAt DESC)`, `INDEX(organizationId, socialAccountId, createdAt DESC)`, `INDEX(status)`.
- **Tenant Isolation:** `organizationId` required on all queries.

### 2.7 `AuditMetric`
- **Purpose:** Stores individual deterministic, verified quantitative metrics computed by the audit engine.
- **Key Fields:** `id`, `organizationId`, `auditId`, `metricKey` (e.g., `engagement_rate`, `avg_views_per_post`, `posting_cadence_weekly`), `label`, `value` (numeric/decimal, nullable if Meta data unavailable), `unit` (`PERCENT` | `COUNT` | `RATIO` | `PER_WEEK`), `previousValue` (nullable), `deltaPercent` (nullable), `availabilityStatus` (`AVAILABLE` | `UNAVAILABLE_META_LIMIT` | `INSUFFICIENT_DATA`), `createdAt`.
- **Relationships:** Belongs to `Audit` and `Organization`.
- **Unique Constraints:** `UNIQUE(auditId, metricKey)`.
- **Indexes:** `INDEX(auditId)`, `INDEX(organizationId, metricKey)`.
- **Tenant Isolation:** Carries `organizationId` directly to prevent cross-tenant joins.

### 2.8 `AuditScore`
- **Purpose:** Stores deterministic category/pillar scores (0–100) that compose the overall audit health score.
- **Key Fields:** `id`, `organizationId`, `auditId`, `category` (`REACH_DISCOVERY` | `ENGAGEMENT_QUALITY` | `CONTENT_CONSISTENCY` | `FORMAT_DIVERSITY`), `score` (int 0–100), `weight` (decimal), `rationaleSummary` (deterministic rule-based string), `createdAt`.
- **Relationships:** Belongs to `Audit` and `Organization`.
- **Unique Constraints:** `UNIQUE(auditId, category)`.
- **Indexes:** `INDEX(auditId)`.
- **Tenant Isolation:** Carries `organizationId` directly.

### 2.9 `AuditRecommendation`
- **Purpose:** Stores AI-synthesized, Zod-validated actionable recommendations clearly separated from raw metrics.
- **Key Fields:** `id`, `organizationId`, `auditId`, `priority` (`HIGH` | `MEDIUM` | `LOW`), `category`, `title`, `rationale`, `actionSteps` (JSONB string array), `evidenceMetricKeys` (string array referencing `AuditMetric.metricKey`), `expectedImpact`, `status` (`OPEN` | `COMPLETED` | `DISMISSED`), `createdAt`, `updatedAt`.
- **Relationships:** Belongs to `Audit` and `Organization`.
- **Unique Constraints:** None.
- **Indexes:** `INDEX(auditId, priority)`, `INDEX(organizationId, status)`.
- **Tenant Isolation:** Carries `organizationId` directly.

### 2.10 `ActivityLog`
- **Purpose:** Append-only audit trail for security-sensitive and operational events (OAuth connect/disconnect, audit triggered, member added).
- **Key Fields:** `id`, `organizationId`, `actorUserId` (nullable for system events), `action` (e.g., `META_CONNECTED`, `AUDIT_STARTED`, `AUDIT_FAILED`), `entityType`, `entityId`, `metadata` (sanitized JSONB — **never** tokens or PII), `createdAt`.
- **Relationships:** Belongs to `Organization` and optionally `User`.
- **Unique Constraints:** None.
- **Indexes:** `INDEX(organizationId, createdAt DESC)`.
- **Tenant Isolation:** Strictly scoped by `organizationId`.
