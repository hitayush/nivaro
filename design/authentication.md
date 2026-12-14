# Authentication — Screen Specifications

**Route Group:** `app/(auth)/` (Native browser scroll, centered `440px`–`480px` Pure White `#FFFFFF` card on Off-White `#F7F6F2` canvas)  
**Design System:** [DESIGN.md](../DESIGN.md) (v2.0.0 — Orange + Off-White + Black)

---

## 1. Sign Up (`/signup`)
- **Card:** `--bg-surface`, `1px solid --border-subtle`, `--radius-lg` (`12px`), `32px` padding.
- **Fields:** Full Name, Work Email, Password (with strength/length helper), Organization / Workspace Name.
- **Primary CTA:** `Create account` (full-width `#FF6B35`, `40px` height).
- **Footer Link:** `"Already have an account? Log in"` (`#C2410C` accessible orange link).
- **States:** Inline Zod validation errors (`#C93B3B` below field), loading spinner in button on submit, `409` duplicate email alert banner.

## 2. Login (`/login`)
- **Fields:** Work Email, Password, `"Forgot password?"` inline link.
- **Primary CTA:** `Log in`.
- **States:** Invalid credentials alert banner (`#FEF2F2` / `#FECACA`), loading state.

## 3. Forgot Password (`/forgot-password`)
- **Fields:** Work Email.
- **Primary CTA:** `Send reset link`.
- **Success State:** Confirmation card showing masked email + `"Resend email"` cooldown action.

## 4. Email Verification (`/verify-email`)
- **Layout:** Centered status card with `40px` mail icon badge (`--accent-subtle`), clear instruction, `"Resend verification email"` secondary button, and `"Continue to Onboarding"` primary action once verified.
