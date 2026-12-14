# ADR-006: Encrypted Server-Side Meta Token Storage

**Status:** Accepted  
**Date:** 2026-12-14

## Context
Meta OAuth User Access Tokens (~60-day long-lived) and Page Access Tokens grant read access to customer social accounts and insights. Storing plaintext tokens in the database or exposing them to client components creates severe security risk.

## Decision
Perform all Meta OAuth exchanges strictly server-side with CSRF-bound `state` verification. Encrypt all User and Page access tokens at rest in PostgreSQL using **AES-256-GCM** (`encryptedToken`, `iv`, `authTag`) with a server-only `TOKEN_ENCRYPTION_KEY`, and never select or serialize token columns into API responses or logs.

## Consequences
- **Positive:** Protects customer tokens even in the event of database snapshot exposure; enforces strict server-side integration boundaries.
- **Negative:** Key rotation requires a re-encryption migration script; lost encryption key invalidates stored tokens (requiring user re-auth).
