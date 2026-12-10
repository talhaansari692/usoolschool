# Usool School

A production-ready financial education platform for Indian learners — covering budgeting, saving, CIBIL credit scores, loans & EMIs, investing basics, salaried taxes, insurance, and MSME finance. **Powered by F2 Fintech.**

> **Educational Disclaimer:** Usool School provides financial education only, not investment, tax or legal advice.

## Tech Stack
- **Framework:** Next.js 16 (App Router, strict TypeScript)
- **Styling & Motion:** Tailwind CSS v4, Radix UI, Framer Motion, Lucide icons
- **Database:** MongoDB via Mongoose (`src/lib/db/`)
- **Auth:** Email OTP (`jose` signed HTTP-only sessions + Resend email delivery) with `LEARNER`, `INSTRUCTOR`, and `ADMIN` roles
- **Testing:** Vitest + Testing Library

## Local Development

```bash
cp .env.example .env
pnpm install
pnpm dev
```

To enable Email OTP login, onboarding persistence, newsletter, and contact submissions:
1. Start MongoDB (`docker compose up -d mongodb redis` or set `DATABASE_URL` in `.env` to your MongoDB Atlas URI).
2. Seed the courses and starter roles:
   ```bash
   pnpm db:seed
   ```
3. Open `http://localhost:3000` (Landing Page) and `http://localhost:3000/login` (Email OTP).

## Live classes

Instructors schedule classes from **Instructor Studio → Live Classes** with an IST start time, seat limit, price, and HTTPS meeting link. Learners reserve seats and join from **Dashboard → Live Classes**. For older classes, an administrator can add a meeting link to open registration. Paid seats use Razorpay Payment Links with the existing `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. The checkout link expires after 15 minutes or when the class starts, whichever comes first. A paid booking is confirmed after Razorpay verifies the full amount.

Set `NEXT_PUBLIC_APP_URL` to the app’s public URL and configure SMTP or Resend. A confirmed booking queues a confirmation and a reminder 30 minutes before class. Bookings made close to the start receive a later reminder when time permits. Local development and Docker Compose process jobs automatically. On a long-lived production Node server, set `LIVE_CLASS_EMAIL_POLLING=true`.

On Amplify, set a random `LIVE_CLASS_EMAIL_JOB_SECRET` of at least 32 characters. Configure a scheduler to send a `POST` to `/api/internal/live-class-emails` every minute with `Authorization: Bearer <LIVE_CLASS_EMAIL_JOB_SECRET>`. Use a scheduler with a 60-second HTTP timeout, such as EventBridge Scheduler invoking a Lambda that makes the HTTPS request. That endpoint processes queued emails and reconciles pending Razorpay checkouts if the learner closes the payment page before returning.

## Quality Checks
- `pnpm lint` — ESLint
- `pnpm typecheck` — TypeScript (`tsc --noEmit`)
- `pnpm test` — Vitest unit tests
- `pnpm build` — Production build (`next build --webpack`)

## Deploy on AWS Amplify Hosting

This repository includes [amplify.yml](./amplify.yml) configured for Next.js SSR (`WEB_COMPUTE`) with `pnpm`.

1. Open **AWS Amplify Console** -> **Create new app** -> **Host web app** -> **GitHub**.
2. Authorize AWS Amplify to access `f2-fintech/usoolschool` and select the `main` branch.
3. Amplify will detect Next.js SSR and load `amplify.yml` automatically.
4. Under **Hosting -> Environment variables**, add:
   - `DATABASE_URL` (MongoDB Atlas connection string — whitelist `0.0.0.0/0` or Amplify NAT/IPs in MongoDB Atlas Network Access)
   - `AUTH_SECRET` (32+ char random string)
   - `OTP_HMAC_SECRET` (32+ char random string)
   - `OTP_TTL_MINUTES` (`10`)
   - `RESEND_API_KEY` and `EMAIL_FROM`
   - `NEXT_PUBLIC_APP_URL` (your Amplify domain, e.g. `https://main.<app-id>.amplifyapp.com` or custom domain)
   - `NEXT_PUBLIC_APP_NAME` (`Usool School`)
   - `NODE_ENV` (`production`)
5. Click **Save and deploy**. Once live, run `pnpm db:seed` once against your production `DATABASE_URL` to seed the 6 courses and initial roles.
