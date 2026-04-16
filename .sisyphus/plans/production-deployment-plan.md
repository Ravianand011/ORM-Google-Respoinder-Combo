# ReplyIQ Production Deployment Plan

To take ReplyIQ from local development (`localhost`) to a fully functional, end-user-ready SaaS application, follow this comprehensive step-by-step roadmap:

## 1. Infrastructure & Hosting
Your current stack (React/Vite + Express + MongoDB) is perfect for modern cloud hosting.

* **Frontend (React/Vite):** Deploy to **Vercel** or **Netlify**. 
  * *Why:* They handle global delivery, automatic SSL, and connect directly to your GitHub repo for automatic updates.
* **Backend (Express):** Deploy to **Railway.app** or **Render.com**. 
  * *Why:* Much easier to manage than AWS for a startup. They natively support Node.js and background workers (for your review-sync jobs).
* **Database (MongoDB):** Migrate from local to **MongoDB Atlas**. 
  * *Why:* It's the official managed service. Provides automated backups, scaling, and high security.
* **Redis (Queue/Cache):** Use **Upstash** or Railway's built-in Redis. 
  * *Why:* Critical for your BullMQ background jobs (which fetch reviews every 15 mins) to run reliably.

## 2. Third-Party APIs & Credentials
Move from testing keys to production-grade services.

* **Google Business Profile API:**
  * Verify your domain ownership in Google Search Console.
  * Move your OAuth consent screen from "Testing" to "In Production".
  * Change "Authorized redirect URIs" from `localhost:3000` to your live API url (e.g., `https://api.yourdomain.com/api/auth/google/callback`).
* **AI Engine (Anthropic Claude):**
  * Add billing details to move out of the free/evaluation tier to prevent rate limits from breaking the auto-responder.
* **Push Notifications (Firebase):**
  * Create a production Firebase project.
  * Generate a new `serviceAccountKey.json` for the production server.

## 3. Domain & SSL Setup
Establish trust and identity for your brand.

* **Buy a Domain:** Purchase your primary domain (e.g., `replyiq.com`).
* **Configure Subdomains:**
  * `app.replyiq.com` → Points to Vercel (Frontend)
  * `api.replyiq.com` → Points to Railway/Render (Backend)
* **SSL Certificates:** Vercel and Railway will automatically generate free Let's Encrypt SSL certificates for you once DNS is pointed.

## 4. Email & Communication
You currently don't have transactional email set up in the backend.

* **Email Provider:** Integrate **Resend** (recommended, very developer-friendly) or **SendGrid**.
* **Required Emails:**
  * "Welcome to ReplyIQ" onboarding email.
  * "Forgot Password" reset links.
  * "New Negative Review Alert" notifications.
* **Authentication:** Set up SPF, DKIM, and DMARC records in your DNS provider so your emails don't go to spam.

## 5. Payments & Subscriptions (Monetization)
To charge users for the software, you need a billing engine.

* **Stripe Integration:**
  * Set up Stripe Billing. Create your tiers (e.g., "Starter $29/mo", "Pro $79/mo").
  * **Customer Portal:** Use Stripe's pre-built Customer Portal so users can upgrade/cancel without you building the UI.
  * **Webhooks:** Create an endpoint (`/api/payments/webhook`) in Express to listen for successful payments and automatically update their account limits in MongoDB.

## 6. Production Security
Lock down the application before inviting real users.

* **CORS Restrictions:** Update your Express backend to ONLY accept requests from your exact frontend URL (e.g., `https://app.replyiq.com`), rather than `*` or `localhost`.
* **Environment Variables:** **Never** commit your `.env` file to GitHub. Add these secrets directly into the Vercel and Railway dashboards:
  * `DATABASE_URL` (Atlas string)
  * `REDIS_URL`
  * `JWT_SECRET` (make this a strong random string)
  * `ENCRYPTION_KEY` (used for encrypting Google tokens in DB)
* **Rate Limiting:** Add `express-rate-limit` to your login and registration routes to prevent brute-force attacks.

## Summary Checklist to Launch:
1. [ ] Push code to GitHub repository
2. [ ] Set up MongoDB Atlas cluster and get connection string
3. [ ] Deploy backend to Railway (add ENV variables)
4. [ ] Deploy frontend to Vercel (add backend URL to ENV)
5. [ ] Buy domain and point DNS records
6. [ ] Move Google OAuth to Production status
7. [ ] Integrate Stripe for payments