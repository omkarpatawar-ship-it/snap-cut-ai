# SnapCut AI — AI Image Background Remover SaaS

**Remove Backgrounds. Keep What Matters.**

SnapCut AI is a dark-neon AI SaaS platform where users upload an image, remove its background in one click via n8n + AI processing, inspect a checkerboard before/after comparison, and download a transparent PNG.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide React, React Router
- **Auth & Database:** Supabase (`@supabase/supabase-js`)
- **Workflow Automation:** n8n Webhooks (Image Processing, Credit Management, Payment Verification)
- **Temporary Storage (Optional):** Cloudinary with immediate post-processing deletion
- **Payments (Integration-Ready):** Razorpay server-side verification workflow

---

## Project Structure

```text
src/
  assets/          # Official SnapCut AI logo (snapcut-logo.png)
  components/      # Reusable UI, Navbar, Footer, ImageUploader, BeforeAfterComparison, PricingCard, DashboardStats
  hooks/           # AuthContext, NotificationContext, useBackgroundRemoval
  layouts/         # MainLayout
  pages/           # LandingPage, WorkspacePage, PricingPage, DashboardPage, LoginPage, SignUpPage, ForgotPasswordPage, ProfilePage
  services/        # supabaseClient, backgroundRemovalService, dashboardService, paymentService
  types/           # Shared TypeScript interfaces
  utils/           # Config, image validation (MIME, size, magic bytes), pricing catalog
docs/
  supabase/        # schema.sql (profiles, processing_logs, payment_orders, RLS, triggers)
  n8n/             # Importable n8n workflow blueprints
```

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your public keys:
   ```bash
   cp .env.example .env
   ```
   - `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` — from your Supabase project settings
   - `VITE_N8N_WEBHOOK_URL` — your active HTTPS n8n webhook URL for background removal
   - `VITE_MAX_FILE_SIZE_MB` — default `10`

   > **Security rule:** Never prefix private API keys (`AI_BG_REMOVAL_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CLOUDINARY_API_SECRET`, `RAZORPAY_KEY_SECRET`) with `VITE_`. Keep all secrets inside n8n environment variables.

3. **Start the dev server:**
   ```bash
   npm run dev
   ```

4. **Typecheck & Production Build:**
   ```bash
   npm run typecheck
   npm run build
   ```

---

## Backend & Automation Setup

### 1. Supabase Setup
1. Create a new Supabase project.
2. Open **SQL Editor** and run [`docs/supabase/schema.sql`](docs/supabase/schema.sql).
3. In **Authentication → URL Configuration**, add your local (`http://localhost:5173`) and production redirect URLs.

### 2. n8n Workflow Setup (Clipdrop + Cloudinary)
1. Import [`docs/n8n/image-processing-workflow.json`](docs/n8n/image-processing-workflow.json) into n8n.
2. Create a **Header Auth** (`httpHeaderAuth`) credential in n8n named `Clipdrop API Key` with header name `x-api-key` and your Clipdrop API key, then bind it to the **`Clipdrop - Remove Background`** node.
3. Configure an unsigned upload preset in Cloudinary (locked to folder `snapcut-ai`) and set your Cloud Name and preset name in **`Cloudinary - Upload Transparent PNG`**.
4. See the full setup & testing walkthrough in [`docs/n8n/SNAPCUT_N8N_WORKFLOW_GUIDE.md`](docs/n8n/SNAPCUT_N8N_WORKFLOW_GUIDE.md).
5. Activate the workflow and set its Production URL as `VITE_N8N_WEBHOOK_URL` in `.env`.

### 3. Razorpay Billing (Future Activation)
1. Import [`docs/n8n/payment-management-workflow.json`](docs/n8n/payment-management-workflow.json).
2. Verify Razorpay HMAC-SHA256 signatures server-side in n8n using `RAZORPAY_WEBHOOK_SECRET` before updating `profiles.plan` and `profiles.credits_remaining` in Supabase.
3. Add `VITE_RAZORPAY_KEY_ID` and `VITE_N8N_BILLING_WEBHOOK_URL` to `.env`.

---

## Deployment

You can deploy the `dist/` build output to **Vercel**, **Netlify**, or **Cloudflare Pages**:
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **SPA Routing:** Ensure all routes fallback to `/index.html` (e.g., `vercel.json` or `_redirects`).
- Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_N8N_WEBHOOK_URL` in your hosting provider's environment settings.
