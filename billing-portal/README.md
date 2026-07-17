# Billing Portal — Multi-Tenant SaaS Billing System

MERN stack (React 19/Vite + Node/Express + MongoDB) billing portal with 4 roles
(Super Admin, Company Admin, Employee, Customer), multi-tenant data isolation,
JWT auth with refresh tokens, invoice PDF generation, and a dashboard.

## What's included and working right now
- JWT auth: register, login, refresh, logout, email verification, forgot/reset password
- Role + multi-tenant middleware enforced on every route
- Customers, Products, Invoices (with server-side GST/discount calc + auto invoice numbers),
  Payments (with balance tracking), Company management (super admin)
- PDF invoice generation (PDFKit) + email delivery (Nodemailer)
- Dashboards (super admin + company, with a revenue chart), CSV export/import for customers
- React frontend: protected routes, role-based sidebar, dark mode, forms, loading skeletons

## Not yet built (flagged honestly, not faked)
Excel report exports, barcode scanning UI, CSV import file-upload UI (API exists,
just needs a file input), a wired payment gateway (architecture is ready — see
`Payment.gateway` field), and Roles/Permissions admin UI (enforced via middleware,
not yet editable in the UI). Ask me to add any of these next.

---

## 1. Local Installation

```bash
# Backend
cd backend
cp .env.example .env   # fill in MONGO_URI, JWT secrets, SMTP creds
npm install
npm run dev             # http://localhost:5000

# Frontend (new terminal)
cd frontend
cp .env.example .env    # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # http://localhost:5173
```

Create your first Super Admin:
```bash
cd backend
npm run seed
# Creates admin@billingportal.com / ChangeMe123! — change the password after first login
```

## 2. Environment Variables

**backend/.env**
| Var | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | any long random strings |
| `SMTP_HOST/PORT/USER/PASS` | e.g. Gmail App Password, or Mailtrap for testing |
| `CLIENT_URL` | your deployed frontend URL (for email links + CORS) |

**frontend/.env**
| Var | Description |
|---|---|
| `VITE_API_URL` | your deployed backend URL + `/api` |

## 3. MongoDB Atlas Setup (2 min)
1. https://cloud.mongodb.com → create a free M0 cluster
2. Database Access → add a user with a password
3. Network Access → Allow Access from Anywhere (0.0.0.0/0) — needed since Render's IP isn't static
4. Connect → Drivers → copy the connection string into `MONGO_URI`

## 4. Fastest path to a LIVE LINK today

### Backend → Render
1. Push this repo to GitHub (steps below)
2. https://render.com → New → Web Service → connect your repo
3. Root directory: `backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add all vars from `.env.example` in Render's Environment tab
7. Deploy → copy the resulting URL, e.g. `https://your-app.onrender.com`

### Frontend → Vercel
1. https://vercel.com → New Project → import the same repo
2. Root directory: `frontend`
3. Framework preset: Vite
4. Environment variable: `VITE_API_URL = https://your-app.onrender.com/api`
5. Deploy → you get `https://your-app.vercel.app` — **this is your submission link**

Then go back to Render and update `CLIENT_URL` to your Vercel URL, and redeploy the backend
(needed for CORS + email links to work).

## 5. GitHub Push Commands
```bash
git init
git add .
git commit -m "Initial commit - Billing Portal"
git branch -M main
git remote add origin https://github.com/<your-username>/billing-portal.git
git push -u origin main
```

## Test accounts after seeding
- Super Admin: `admin@billingportal.com` / `ChangeMe123!`
- Register a company at `/register` to get a Company Admin account
