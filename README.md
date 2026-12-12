# KalaSetu 🪔

A marketplace where local artisans sell directly to customers, with no middleman. The admin only approves artisans and their products.

**Stack:** React + Vite + Tailwind + Framer Motion + react-i18next (frontend), Node + Express + Mongoose (backend), MongoDB Atlas, Cloudinary (images), Brevo (email codes and notifications). The site is available in English, Kannada and Hindi.

One Render web service runs everything: Express serves the built React app and the API lives under `/api`, so there are no CORS or cross-site cookie problems.

```
kalasetu/
├─ package.json        root scripts: build, start, seed, hash-pin
├─ .env.example        copy to .env and fill in
├─ server/             Express API (models, routes, controllers, middleware, scripts)
└─ client/             React app (pages, components, i18n translations)
```

---

## 1. What you need before starting

1. **Node.js 18 or newer** (download the LTS version from nodejs.org). Check with `node -v`.
2. Free accounts at: MongoDB Atlas, Brevo, Cloudinary, GitHub, Render.
3. A code editor such as VS Code.

---

## 2. MongoDB Atlas (database)

1. Sign up at mongodb.com/atlas and create a **free (M0) cluster**.
2. **Database Access** → Add New Database User → choose a username and a password (letters and numbers only makes life easier) → give it "Read and write to any database".
3. **Network Access** → Add IP Address → **Allow access from anywhere** (`0.0.0.0/0`). Render's free plan has no fixed IP, so this is needed. Your password protects the database.
4. **Database** → Connect → Drivers → copy the connection string. It looks like
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
5. Replace `USER` and `PASSWORD`, and add the database name `kalasetu` before the `?`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/kalasetu?retryWrites=true&w=majority`
   This whole line is your `MONGODB_URI`.

## 3. Brevo (emails)

1. Sign up at brevo.com (the free plan allows about 300 emails a day).
2. **Senders, Domains & Dedicated IPs → Senders → Add a sender.** Use an email you own and click the verification link Brevo emails you. This address is your `BREVO_SENDER_EMAIL`. Emails sent from a free Gmail address may land in spam. A custom domain is better when you go live.
3. **SMTP & API → API Keys → Generate a new API key.** Copy it now. This is `BREVO_API_KEY`. (The app uses the HTTP API, not SMTP.)

## 4. Cloudinary (images)

1. Sign up at cloudinary.com (free plan).
2. Open the **Dashboard**. You will see **Cloud name**, **API Key** and **API Secret** (click the eye icon). These are `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

---

## 5. Environment variables

Copy `.env.example` to `.env` in the project root (same folder as the root `package.json`) and fill in every line.

| Variable | What it is |
|---|---|
| `NODE_ENV` | `development` on your computer, `production` on Render. In production, cookies are HTTPS-only and email codes are never printed. |
| `PORT` | Port for the server. Default 5000. Render sets this itself. |
| `MONGODB_URI` | The Atlas connection string from step 2. |
| `JWT_SECRET` | A long random secret used to sign login cookies. Generate one with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `ADMIN_EMAIL` | The email address allowed to sign in as admin. The admin code is sent here, so it must be an inbox you can open. |
| `ADMIN_PIN_HASH` | The bcrypt hash of your secret admin PIN (see below). Never store the PIN itself. |
| `BREVO_API_KEY` | Brevo API key. If empty in development, email codes are printed in the server terminal instead. |
| `BREVO_SENDER_EMAIL` | The verified sender address from Brevo. |
| `BREVO_SENDER_NAME` | Name shown on emails, for example `KalaSetu`. |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary credentials. |

**Create the admin PIN hash** (use a PIN of at least 6 characters that you will remember):

```
npm install --prefix server
npm run hash-pin -- YourSecretPin
```

Copy the long line it prints (it starts with `$2a$` or `$2b$`) into `ADMIN_PIN_HASH`. In the local `.env` file wrap it in single quotes: `ADMIN_PIN_HASH='$2b$12$...'`. On Render paste it without quotes.

**Never share or upload your `.env` file.** It is already listed in `.gitignore`.

---

## 6. Run it on your computer

```
npm install --prefix server
npm install --prefix client
```

Open **two terminals** in the project folder:

```
npm run dev:server     # terminal 1: API on http://localhost:5000
npm run dev:client     # terminal 2: website on http://localhost:5173
```

Open **http://localhost:5173**.

Optional: add demo artisans and products (they appear in Browse straight away):

```
npm run seed
```

Demo accounts use `@kalasetu.demo` emails, so nobody can sign in as them. To try the artisan side, sign up yourself as an artisan.

**Testing without Brevo:** leave `BREVO_API_KEY` empty. The 6-digit code is printed in the terminal running the server.

**Try the full flow:**
1. Sign up as an artisan with a Gmail address and the emailed code. You see "Waiting for approval".
2. Open `http://localhost:5173/admin-login` and sign in with `ADMIN_EMAIL`, your PIN and the emailed code.
3. In the admin panel, approve the artisan. Then sign in as the artisan again (or refresh), fill the profile and add a product.
4. Approve the product in the admin panel. It now shows in Browse.
5. Sign up as a customer (use a different Gmail), open the product, and try WhatsApp, the email inquiry and the heart button.

---

## 7. Deploy on Render (one service)

1. Create a GitHub account and a new **private repository**. Upload the whole project (`.env` must NOT be included; `.gitignore` already excludes it).
   - Using git: `git init`, `git add .`, `git commit -m "KalaSetu"`, then follow GitHub's "push an existing repository" commands.
2. Sign in at render.com → **New → Web Service** → connect the GitHub repository.
3. Fill the form:
   - **Language / Runtime:** Node
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
   - **Instance type:** Free
4. Open **Environment** and add every variable from section 5. Set `NODE_ENV` = `production`. You do not need `PORT`. Also add `NODE_VERSION` = `20`.
5. Click **Create Web Service**. The first build takes a few minutes. When it says "Live", open your `https://your-name.onrender.com` address.
6. Check `https://your-name.onrender.com/api/health`. It should show `{"status":"ok", ...}`.

**Good to know:** Render's free plan puts the service to sleep after about 15 minutes without visitors. The next visit can take **about a minute** to load while it wakes up. Share this with artisans so they are patient. A paid plan removes the sleep.

---

## 8. How security works

- Email codes: 6 digits, stored hashed, expire in 5 minutes, locked after 5 wrong tries, resend allowed after 60 seconds, and strict rate limits.
- Login cookie: httpOnly, secure (in production), sameSite strict, 7 days. Sign out clears it.
- Every protected route checks the role (customer, artisan or admin). Blocked users are rejected on every request.
- Admin sign-in needs the admin email, the secret PIN and an emailed code. The page `/admin-login` is not linked anywhere.
- helmet, rate limiting, input sanitising and validation. Uploads accept only JPG, PNG or WebP up to 5 MB, and the real file content is checked.
- Secrets live only in environment variables. Codes are never logged in production.

---

## 9. If something goes wrong

| Problem | Fix |
|---|---|
| `Missing environment variable: ...` | Add it to `.env` (local) or Render's Environment tab, then restart. |
| `Database connection failed` | Check the password in `MONGODB_URI` and that Atlas Network Access allows `0.0.0.0/0`. Special characters in the password must be URL-encoded, or use a simple password. |
| No email arrives | Check that the Brevo sender is verified, look in spam, and check Brevo's Transactional → Logs. Locally you can leave `BREVO_API_KEY` empty and read the code in the terminal. |
| Image upload fails | Re-check the three Cloudinary values. Images must be JPG, PNG or WebP and under 5 MB. |
| Render build fails on `vite` or `tailwindcss` not found | The Build Command must be exactly `npm run build`. It installs the client's dev tools on purpose. |
| Build fails with a code error | Open the Render build log, find the first red error line, and fix that file. This project was written without being compiled in the authoring environment, so a small typo is possible. Fixing it is usually one line. |
| Cannot sign in locally | Open the site at `http://localhost:5173`. In production the cookie only works over HTTPS, which Render provides. |
| Website takes about a minute on first visit | Normal on Render's free plan (see section 7). |

Made with respect for Indian craft. 🙏
