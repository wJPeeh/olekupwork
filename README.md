# ShiftTrack — Employee Shift Tracking

A full-stack web app for tracking employee shifts and revenue. Employees clock
in/out with a live timer and log the revenue they earned; admins see the whole
team's activity at a glance.

Built with **React + Vite + Tailwind CSS** (frontend), **Node.js + Express**
(backend), **MongoDB Atlas** (database), and **JWT** auth.

---

## Features

### Employee view
- Live shift timer (`HH:MM:SS`) counting up while clocked in
- **Start Shift** / **End Shift** button; ending opens a modal to enter revenue earned
- Stat cards: Total Revenue (month-to-date), Total Shifts, Hours Worked
- Shift history table (start, end, duration, revenue)
- 30-day revenue chart (Recharts)

### Admin view
- **Overview**: all employees with shift data, total/MTD team revenue, active-employee
  indicators, and a 30-day team revenue chart
- **Team management** (`/admin/team`): searchable employee directory with status
  (On Shift / Offline / Inactive), total shifts, revenue and join date; per-row
  **Edit**, **Remove** (soft delete) and **View Profile** actions
- **Employee profile** (`/admin/employees/:id`): info header, stat cards
  (shifts, hours, revenue, average shift duration), full shift history, and a
  30-day revenue chart
- Create new employee/admin accounts (no public self-registration)
- Soft delete only — removed employees keep their shift history and can no longer
  sign in; admins cannot delete themselves

### Security
- Passwords hashed with **bcrypt** (12 rounds)
- **JWT** stored in `localStorage`, 8-hour expiry, protected-route middleware
- Input validation on every route (**express-validator**)
- **helmet** security headers, **CORS** locked to the frontend origin
- **express-rate-limit** on the login route
- Mongoose schema validation; passwords/tokens never returned in responses
- No stack traces leaked in production

---

## Project structure

```
.
├── client/                 # React + Vite + Tailwind frontend
│   └── src/
│       ├── api/            # axios client (JWT interceptor)
│       ├── components/     # Layout, Sidebar, charts, modals, icons
│       ├── context/        # AuthContext
│       ├── pages/          # Login, EmployeeDashboard, AdminDashboard
│       └── utils/          # formatting helpers
└── server/                 # Express API
    ├── config/             # db connection
    ├── controllers/        # auth, shift, admin logic
    ├── middleware/         # auth, validation, error handling
    ├── models/             # User, Shift (Mongoose)
    ├── routes/             # auth, shifts, admin
    └── server.js           # app entry point
```

---

## Prerequisites

- **Node.js 18+** and npm
- A free **MongoDB Atlas** account (steps below)

---

## 1. Create a free MongoDB Atlas cluster

1. Go to <https://www.mongodb.com/cloud/atlas/register> and create a free account.
2. Create a new project, then **Build a Database** → choose the free **M0** tier
   and a cloud region near you. Click **Create**.
3. **Create a database user**: under *Security → Database Access*, add a user with
   a username and password. Save these — you'll need them in the connection string.
4. **Allow network access**: under *Security → Network Access*, click *Add IP
   Address*. For development you can use **Allow access from anywhere**
   (`0.0.0.0/0`). For production, restrict to your server's IP.
5. **Get the connection string**: go to *Database → Connect → Drivers*. Copy the
   URI; it looks like:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
   Replace `<user>` and `<password>` with the database user you created, and add a
   database name before the `?`, e.g. `.../shifttracker?retryWrites=true&w=majority`.

---

## 2. Run the backend

```bash
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/shifttracker?retryWrites=true&w=majority
JWT_SECRET=<paste a long random string>
JWT_EXPIRES_IN=8h
CLIENT_ORIGIN=http://localhost:5173
SEED_ADMIN_NAME=Admin
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=ChangeMe123!
```

Generate a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Create the first admin account, then start the server:

```bash
npm run seed     # creates the admin from SEED_ADMIN_* values
npm run dev      # starts the API on http://localhost:5000
```

---

## 3. Run the frontend

```bash
cd client
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev                 # starts Vite on http://localhost:5173
```

For local development you can leave `VITE_API_URL` empty — Vite proxies `/api`
to `http://localhost:5000` automatically.

Open <http://localhost:5173> and log in with the seeded admin
(`admin@example.com` / `ChangeMe123!` unless you changed them). From the admin
view, click **Add team member** to create employee accounts, then log in as an
employee to start tracking shifts.

---

## API reference

| Method | Endpoint                         | Auth        | Description                       |
| ------ | -------------------------------- | ----------- | -------------------------------- |
| POST   | `/api/auth/login`                | public      | Log in, returns JWT + user       |
| GET    | `/api/auth/me`                   | any user    | Current user                     |
| POST   | `/api/auth/employees`            | admin       | Create an employee/admin account |
| GET    | `/api/shifts/active`             | employee    | Current open shift (or null)     |
| POST   | `/api/shifts/start`              | employee    | Start a shift                    |
| POST   | `/api/shifts/end`                | employee    | End shift (body: `{ revenue }`)  |
| GET    | `/api/shifts/history`            | employee    | Completed shifts                 |
| GET    | `/api/shifts/stats`              | employee    | Personal stats + 30-day series   |
| GET    | `/api/admin/overview`            | admin       | Team stats + per-employee data   |
| GET    | `/api/admin/employees`           | admin       | Employee directory + stats       |
| GET    | `/api/admin/employees/:id`       | admin       | One employee's profile + stats   |
| GET    | `/api/admin/employees/:id/shifts`| admin       | One employee's full shift list   |
| PUT    | `/api/admin/employees/:id`       | admin       | Update employee name/email       |
| DELETE | `/api/admin/employees/:id`       | admin       | Soft delete (deactivate)         |

---

## Deployment

### Backend → Railway

1. Push this repo to GitHub.
2. On <https://railway.app>, create a project from your repo and set the **root
   directory** to `server`.
3. Add environment variables (from your `.env`): `MONGO_URI`, `JWT_SECRET`,
   `JWT_EXPIRES_IN`, `NODE_ENV=production`, and `CLIENT_ORIGIN` (your Vercel URL).
   Railway provides `PORT` automatically.
4. Railway uses the included `Procfile` / `railway.json` to run `node server.js`.
5. After the first deploy, run the seed once (Railway shell): `npm run seed`.

### Frontend → Vercel

1. On <https://vercel.com>, import the repo and set the **root directory** to
   `client`.
2. Framework preset: **Vite**. Build command `npm run build`, output dir `dist`
   (auto-detected). The included `vercel.json` handles SPA routing.
3. Add an environment variable `VITE_API_URL` = your Railway backend URL
   (e.g. `https://your-api.up.railway.app`), then deploy.
4. Set `CLIENT_ORIGIN` on the backend to your final Vercel URL and redeploy the
   backend so CORS accepts it.

---

## Progressive Web App (PWA)

The frontend is installable and works offline (built with `vite-plugin-pwa`).

- **Manifest**: name/short-name *ShiftTracker*, `standalone` display, theme
  `#1a1a1a`, background `#f5f0e8`, with 192/512 + maskable icons.
- **Service worker** (`client/src/sw.js`): precaches the app shell + static
  assets, caches API **GET** requests (NetworkFirst), and serves
  `public/offline.html` when a navigation fails with no cache.
- **Install prompt**: a mobile banner uses the native install flow on
  Android/Chromium and shows "Share → Add to Home Screen" instructions on iOS.

Icons are generated from an inline SVG — regenerate them anytime with:

```bash
cd client && npm run generate-icons
```

The service worker is disabled in `npm run dev` (to avoid cache confusion).
To test the PWA locally, build and preview the production bundle:

```bash
cd client
npm run build
npm run preview            # serves dist/ with the SW active
```

Then open the preview URL, check the install prompt, and use your browser's
**Application → Service Workers / Manifest** dev-tools to verify offline mode.
On iOS, installability requires serving over **HTTPS** (works on your deployed
Vercel URL).

## Notes

- Revenue is stored per shift; "month-to-date" is computed from shift start dates.
- Tokens expire after 8 hours; a 401 from the API automatically logs the user out.
- Never commit your `.env` files — only the `.env.example` templates are tracked.
