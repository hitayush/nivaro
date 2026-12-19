# Nivaro Production Setup: Meta Graph & Marketing API + Docker VPS

This guide walks you from zero to a live production deployment of Nivaro with HTTPS, PostgreSQL, Meta Organic Graph API (Facebook Pages + Instagram Professional), and Meta Marketing API (`ads_read`).

---

## 1. Meta Developer App Setup

1. Go to [developers.facebook.com](https://developers.facebook.com/) → **My Apps** → **Create App**.
2. Choose **Other** → **Business** (required for Marketing API and Instagram Insights).
3. Name the app (e.g., `Nivaro Production`) and attach your Meta Business Portfolio.

### Add Products
In the App Dashboard, add:
- **Facebook Login for Business** (or **Facebook Login**)
- **Marketing API**
- **Instagram Graph API** (via Instagram product / Graph API)

### Configure Facebook Login OAuth Redirects
Under **Facebook Login → Settings**:
- **Client OAuth Login**: Yes
- **Web OAuth Login**: Yes
- **Enforce HTTPS**: Yes
- **Valid OAuth Redirect URIs**:
  ```
  https://app.yourdomain.com/api/integrations/meta/callback
  ```
  *(For local testing you can also add `http://localhost:3000/api/integrations/meta/callback`.)*

### Configure Required App Settings (Basic)
Under **App Settings → Basic**:
- **App Domains**: `app.yourdomain.com`
- **Privacy Policy URL**: `https://app.yourdomain.com/privacy`
- **User Data Deletion** → select **Data Deletion Callback URL**:
  ```
  https://app.yourdomain.com/api/integrations/meta/data-deletion
  ```
- Copy your **App ID** (`META_APP_ID`) and **App Secret** (`META_APP_SECRET`). Never commit these to Git.

### Permissions Requested by Nivaro
Nivaro requests read-only scopes during OAuth (`src/lib/integrations/meta-client.ts`):
- `pages_show_list` — list authorized Facebook Pages
- `pages_read_engagement` — read Page post reactions, comments, shares
- `read_insights` — read Page & content insights
- `instagram_basic` — read linked Instagram Professional account metadata and media
- `instagram_manage_insights` — read per-post Reels/post views, reach, saves, shares
- `ads_read` — read ad accounts, campaigns, spend, clicks, frequency, conversions, ROAS

### Development Mode vs. Live Mode
- **Testing immediately (Development Mode):** Add your own Meta account, client tester accounts, and target Ad Account/Page admins under **App Roles → Roles** (Admin / Developer / Tester). You can pull real live data right away without waiting for App Review.
- **Public users (Live Mode):** Submit the 6 permissions above for **Meta App Review** (with screencasts of the Nivaro login, account discovery, and audit reports), complete **Business Verification**, then switch the app toggle from Development to **Live**.

---

## 2. Provision Your VPS & DNS

1. Provision a Linux VPS (Ubuntu 24.04 recommended, minimum 2 vCPU / 2 GB RAM / 25 GB SSD).
2. Point an **A record** in DNS for `app.yourdomain.com` to your VPS public IPv4 address.
3. Open firewall ports **22** (SSH), **80** (HTTP — Let's Encrypt challenge), and **443** (HTTPS). Do **not** expose port `5432` (PostgreSQL stays private inside the Docker network).
4. Install Docker & Docker Compose:
   ```bash
   curl -fsSL https://get.docker.com | sh
   sudo usermod -aG docker $USER
   newgrp docker
   ```

---

## 3. Deploy PostgreSQL + Nivaro + Caddy (HTTPS)

1. Clone the repository onto the VPS:
   ```bash
   git clone https://github.com/hitayush/nivaro.git
   cd nivaro
   ```
2. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Generate cryptographically strong secrets:
   ```bash
   openssl rand -hex 32   # use for SESSION_SECRET
   openssl rand -hex 32   # use a separate one for TOKEN_ENCRYPTION_KEY
   openssl rand -base64 24 # use for POSTGRES_PASSWORD
   ```
4. Fill in `.env`:
   - `APP_DOMAIN="app.yourdomain.com"`
   - `NEXT_PUBLIC_APP_URL="https://app.yourdomain.com"`
   - `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
   - `SESSION_SECRET`, `TOKEN_ENCRYPTION_KEY`
   - `META_APP_ID`, `META_APP_SECRET`
   - `META_REDIRECT_URI="https://app.yourdomain.com/api/integrations/meta/callback"`
   - `META_GRAPH_API_VERSION="v22.0"`
   - `ANTHROPIC_API_KEY` (optional; if omitted, organic audits complete with `COMPLETED_WITHOUT_AI`)

5. Build and start the stack:
   ```bash
   docker compose up -d --build
   ```
   On startup:
   - `postgres:16-alpine` initializes the database and passes its healthcheck.
   - `app` runs `docker-entrypoint.sh` (`prisma migrate deploy` if `prisma/migrations/` exists, otherwise `prisma db push --skip-generate`) and launches Next.js standalone on port `3000`.
   - `caddy:2-alpine` automatically obtains and renews a TLS certificate for `APP_DOMAIN` and proxies HTTPS traffic to `app:3000`.

6. Verify health:
   ```bash
   curl -i https://app.yourdomain.com/api/health
   ```
   Expected response: HTTP `200` with `{"status":"ok","database":"ok",...}`.

7. *(Recommended after first schema push)* Commit an initial Prisma migration from your dev machine so future deploys use `prisma migrate deploy` instead of `db push`.

---

## 4. End-to-End Verification Checklist

1. Open `https://app.yourdomain.com/signup` and create your workspace owner account.
2. Go to **Dashboard → Accounts** and click **Continue with Facebook OAuth**.
   - Approve all 6 requested permissions (including `ads_read`).
   - Confirm you redirect back to `/dashboard/accounts?metaConnected=true`.
3. Click **Discover Pages & IG** and add your Facebook Page + linked Instagram Professional account.
   - Run a **30d Audit** and verify Reels/post likes, comments, saves, shares, reach, and views against **Instagram Insights** for 5 sampled posts.
4. Go to **Dashboard → Ads & ROAS** and click **Discover Ad Accounts**.
   - Select your ad account and click **Run 90d Ads Audit**.
   - Cross-check **3-month total spend**, **lead ad clicks / leads / CPL**, **click frequency & Meta frequency**, and **sales ROAS change** against **Meta Ads Manager** for the same date range (allow ~48h for Meta's normal reporting lag).
5. Confirm `https://app.yourdomain.com/privacy` and `https://app.yourdomain.com/data-deletion` load cleanly over HTTPS.

---

## 5. Common Troubleshooting

| Issue | Likely Cause & Fix |
|---|---|
| `URL Blocked: This redirect failed` | `META_REDIRECT_URI` in `.env` does not **exactly** match Valid OAuth Redirect URIs in the Meta App Dashboard. |
| `No ad accounts were returned` | User didn't grant `ads_read`, or the token was issued before `ads_read` was added. Disconnect and reconnect Meta. |
| `META_REAUTH_REQUIRED` (code `190`) | Token expired or access was revoked in Facebook Business Integrations. Reconnect Meta from Dashboard → Accounts. |
| ROAS shows `NOT_TRACKED` | Ad account has no `Purchase` conversion events with revenue `value` tracked via Meta Pixel / Conversions API. |
| SSL certificate fails in Caddy | Verify DNS A record points to the VPS IP and ports 80/443 are open in both cloud firewall and `ufw`. |
| Inspect logs | `docker compose logs -f app caddy postgres` |
