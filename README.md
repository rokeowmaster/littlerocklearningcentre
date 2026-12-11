# Little Rock Learning Centre

A responsive school website for Little Rock Learning Centre in Kisumu, with
information pages, a guardian portal, and server-verified Safaricom M-Pesa
school-fee payments.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

- `/` — home
- `/about` — school values and story
- `/learning` — Playgroup, PP1, PP2 and Grades 1–3
- `/school-life` — learning and community
- `/admissions` — how to enquire and join
- `/fees` — fee schedule and original PDF
- `/contact` — phone and location
- `/portal` — family portal and fee receipts
- `/portal/login` — secure sign in

## Configure the family portal

The portal uses Supabase Auth and Postgres. Until the school configures these
services, portal access and payments are intentionally unavailable.

1. Create a Supabase project and copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and
   the server-only `SUPABASE_SECRET_KEY` from the Supabase project settings.
   Never expose the secret key in browser code or commit it.
3. Run
   [`supabase/migrations/202612110001_school_portal_and_mpesa.sql`](./supabase/migrations/202612110001_school_portal_and_mpesa.sql)
   and [`supabase/migrations/202612110002_admissions_applications.sql`](./supabase/migrations/202612110002_admissions_applications.sql)
   in the Supabase SQL Editor.
4. Create guardian accounts in Supabase Auth. Link each learner to a guardian
   from the SQL Editor, using the guardian's Auth user ID:

   ```sql
   insert into public.students (
     guardian_id,
     full_name,
     class_level,
     admission_number
   )
   select id, 'Learner name', 'playgroup', 'LR-0001'
   from auth.users
   where email = 'guardian@example.com';
   ```

   Use one of these `class_level` values: `playgroup`, `pp1`, `pp2`,
   `grade_1`, `grade_2`, or `grade_3`. Only an administrator should create
   guardian and learner records.
5. In Supabase Auth settings, allow the deployed site's `/portal/update-password`
   URL as a redirect URL. Add the local URL too when testing password resets.

Row-level security restricts learner, payment-request and receipt reads to
their linked guardian. New payment requests and confirmed receipts are written
only by server routes using the server-only Supabase key. The database function
records a receipt and closes its request atomically.

The admissions page accepts prospective-family enquiries once Supabase is
configured. Applications are stored privately in
`public.admissions_applications`; staff can review them in the Supabase SQL
Editor, for example:

```sql
select created_at, guardian_name, guardian_email, guardian_phone,
       student_name, requested_class, message, status
from public.admissions_applications
order by created_at desc;
```

Update `status` to `in_review`, `contacted` or `closed` as the team follows up.
An enquiry is not an offer of admission and does not create a family portal
account or student record.

## Configure Safaricom Daraja

1. Create and configure the school's Daraja app. Start with sandbox credentials.
2. Fill in the `MPESA_*` values in `.env.local`:
   - `MPESA_ENVIRONMENT`: `sandbox` or `production`
   - `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`
   - `MPESA_SHORT_CODE`, `MPESA_TRANSACTION_TYPE`, `MPESA_PASSKEY`
     (`CustomerPayBillOnline` for a Paybill or `CustomerBuyGoodsOnline` for a Till)
   - `MPESA_CALLBACK_TOKEN`: a random secret of 32–128 URL-safe characters
   - `MPESA_CALLBACK_URL`: the public HTTPS callback URL ending in
     `/api/payments/mpesa/callback/<same-token>`
3. Make the callback URL reachable from Safaricom. A local development server
   needs a public HTTPS tunnel for callback testing.
4. Restart the Next.js server after changing environment variables. Switch to
   production credentials only after the school and Daraja app are approved.

The server calculates the amount from the selected learner's class and the
published school fee schedule; it does not trust a fee amount sent by the
browser. A payment is added to the receipt ledger only after the callback's
learner, amount and phone details match and a Safaricom STK Query confirms the
transaction. The callback token is an additional gate, not a substitute for
that confirmation.

This project does not include credentials, a deployed callback host, student
records or school-specific Daraja approval. Do not accept live payments until
the school has configured and tested those items.
