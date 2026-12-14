# Onboarding Journey — Screen Specifications

**Route Group:** `app/(auth)/onboarding/` (Native scroll, `560px`–`640px` centered Pure White `#FFFFFF` card on Off-White `#F7F6F2` canvas, horizontal step transitions `220ms`)  
**Progress Indicator:** Persistent top stepper (`Step X of 10` + slim `#FF6B35` progress bar on `#E8E6E1` track + `Back` / `Skip for now` where applicable).

---

## 10-Step Onboarding Flow

1. **Welcome Screen:** Warm, concise greeting, 3-bullet overview of what happens next (Organization setup → Meta OAuth → First Audit), `Get started` CTA.
2. **Organization Creation:** Confirm or refine Organization Name + Workspace Slug preview (`nivaro.app/<slug>`).
3. **Business Information:** Business Type (`SMB` | `Agency` | `In-House Team`), Website URL (optional), Team Size selector.
4. **Industry Selection:** Searchable/selectable industry pills (`E-commerce`, `SaaS`, `Local Services`, `Creator / Media`, `Agency`, `Healthcare`, `Other`).
5. **Marketing Goals:** Multi-select goal cards (`Increase Reach`, `Boost Engagement`, `Grow Followers`, `Optimize Posting Cadence`, `Client Reporting`).
6. **Connect Meta Account:** Clear pre-OAuth explainer card detailing read-only scope, AES-256-GCM token encryption, and `Continue with Facebook` primary CTA.
7. **Permissions Explanation:** Transparent breakdown of requested Meta permissions (`pages_show_list`, `pages_read_engagement`, `read_insights`, `instagram_basic`, `instagram_manage_insights`) and why each is needed.
8. **Facebook Page Selection:** Radio/card list of authorized Facebook Pages returned by `GET /me/accounts` (shows Page name, category, follower count, and linked IG indicator). Includes empty state if no Pages are found.
9. **Instagram Professional Account Selection:** Shows the linked Instagram Business/Creator account (`@username`, follower count, media count) or clear guidance if the selected Page has no linked IG Professional account.
10. **Connection Success:** Summary card confirming connected Organization + Facebook Page + Instagram Professional account, with primary CTA `Run First Marketing Audit` (triggers `POST /api/audits`) and secondary `Go to Dashboard`.
