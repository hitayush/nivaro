# Settings — Screen Specifications

**Route Group:** `app/(dashboard)/settings/*` (Inside Deep Black `#171717` dashboard shell; Off-White `#F7F6F2` canvas, Pure White `#FFFFFF` form cards, left settings sub-nav `200px` + `720px` max form column, native scroll)  
**Design System:** [DESIGN.md](../DESIGN.md) (v2.0.0 — Orange + Off-White + Black)

---

## 1. Profile Settings (`/settings/profile`)
- Avatar initials, Full Name, Email (read-only/verified badge), Password change form (`Current`, `New`, `Confirm`), `Save changes` CTA.

## 2. Organization Settings (`/settings/organization`)
- Organization Name, Workspace Slug, Industry & Business Type, Danger Zone (`Delete Organization` with confirmation modal, `OWNER` only).

## 3. Connected Accounts (`/settings/accounts`)
- Table/cards of selected Facebook Pages and Instagram Professional accounts (`Active`, `Last Synced`, `Run Audit`, `Remove Account`).

## 4. Integration Management (`/settings/integrations`)
- **Meta OAuth Connection Card:** Shows connected Meta user, granted scopes (`pages_show_list`, `pages_read_engagement`, `instagram_basic`, `instagram_manage_insights`), token status (`Active` / `Reauth Required`), `Reconnect Meta` and `Disconnect` actions.

## 5. Team Management (`/settings/team`)
- Member list table (`Name`, `Email`, `Role`: `OWNER` | `ADMIN` | `MEMBER`, `Status`), `Invite Member` modal, role selector, remove member action.

## 6. Notification Settings (`/settings/notifications`)
- Toggle switches for Audit Completed email, Meta Token Expiration / Reauth warning, and Weekly Digest (future).

## 7. Billing Settings (`/settings/billing`)
- Current plan card (`Free / MVP`), usage meters (Connected Accounts, Audits Run), and placeholder `"Upgrade plans coming in Version 2"` notice.
