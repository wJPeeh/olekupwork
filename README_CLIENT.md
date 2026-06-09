# ShiftTracker — Simple Setup Guide

> **You do not need to understand code to follow this guide.**
> Just follow each step exactly, in order. Copy and paste the commands where you
> see them. If a step says to copy something, copy the whole line.

This guide walks you through getting the ShiftTracker app running on your own
computer, from start to finish. Take your time — there is no rush, and you can
stop and come back at any point.

---

## A quick word before you start

This app has two parts that work together:

- The **backend** (the "engine") — it stores your data and handles logins.
- The **frontend** (the "screen") — the pages you see and click on.

You will start both. Think of it like a car: the engine (backend) must run for
the dashboard (frontend) to work. We'll start the engine first.

You will also use a **terminal** (sometimes called "Command Prompt" or
"PowerShell" on Windows, or "Terminal" on a Mac). This is just a window where you
type commands. Don't worry — we'll tell you exactly what to type.

> **How to open the terminal:**
> - **Windows:** Click the Start menu, type `PowerShell`, and press Enter.
> - **Mac:** Press `Command (⌘) + Space`, type `Terminal`, and press Enter.

---

## 1. What you need to install (Prerequisites)

You need to install two free programs first. You only ever do this once.

### 1a. Node.js

Node.js is the program that actually runs the app on your computer.

1. Go to **https://nodejs.org**
2. You will see two big green download buttons. Click the one that says
   **"LTS"** (it stands for "Long Term Support" — it's the stable, recommended
   version). **Do not** pick the other one.
3. Open the file you just downloaded and click **Next / Continue / Agree** through
   the installer, leaving everything at its default settings. Then click
   **Finish**.

**Check that it worked:** open your terminal (see the box above) and type this,
then press Enter:

```bash
node -v
```

If you see a number like `v20.11.0`, it worked. If you see an error, restart your
computer and try again.

### 1b. Git

Git is a tool that downloads the project files for you in one step.

1. Go to **https://git-scm.com**
2. Click the **Download** button (it usually detects your computer automatically).
3. Open the downloaded file and click **Next / Continue** through the installer,
   leaving everything at its default settings, then **Finish**.

**Check that it worked:** in your terminal, type this and press Enter:

```bash
git --version
```

If you see something like `git version 2.43.0`, you're all set.

---

## 2. How to get the project

Now we'll download the project to your computer.

1. Open your terminal.
2. First, go to the folder where you want to keep the project. The Desktop is an
   easy choice. Type this and press Enter:

   ```bash
   cd Desktop
   ```

3. Now download the project. Type this and press Enter (replace the web address
   with the one you were given for this project):

   ```bash
   git clone <THE-PROJECT-LINK-YOU-WERE-GIVEN>
   ```

   > If you already have the project as a ZIP file instead of a link, just
   > unzip it onto your Desktop and skip this command.

4. A new folder appears with the project inside it. Move into it by typing:

   ```bash
   cd Oleksandr
   ```

   > If the folder has a different name, use that name instead. After cloning,
   > the terminal usually tells you the folder name.

Keep this terminal window open — you'll use it again soon.

---

## 3. Setting up the database (MongoDB Atlas)

The app needs a place to store its information (employees, shifts, revenue). We
use a **free** online database called MongoDB Atlas. Nothing to install — it
lives on the internet.

### 3a. Create a free account

1. Go to **https://www.mongodb.com/cloud/atlas/register**
2. Sign up with your email (or your Google account). It's free.
3. Answer the welcome questions however you like — they don't affect anything.

### 3b. Create a free cluster (your database)

A "cluster" is just the name for your database server.

1. When asked to choose a plan, pick the **free** option. It is labeled **M0**
   (sometimes shown as "Free" or "Shared"). **Make sure you pick the free one** —
   it costs nothing.
2. You can leave the cloud provider and region at their defaults (or pick a region
   close to you).
3. Click **Create** and wait a minute or two while it sets up.

### 3c. Create a database user (a username and password)

This is the username and password the app uses to talk to the database. It is
**not** your login for the app itself.

1. Look for a section called **Database Access** (under "Security" on the left
   menu).
2. Click **Add New Database User**.
3. Choose a **username** (for example `shiftadmin`).
4. Set a **password**. Click "Autogenerate" or type your own.
   **Write this username and password down somewhere safe** — you'll need them in
   a moment.
5. Click **Add User**.

### 3d. Allow access from anywhere

This tells the database it's okay for your computer to connect to it.

1. Look for a section called **Network Access** (under "Security").
2. Click **Add IP Address**.
3. Click the button that says **Allow Access from Anywhere** (it fills in
   `0.0.0.0/0`).
4. Click **Confirm**.

### 3e. Get the connection string

The "connection string" is a special web address that links the app to your
database.

1. Go back to **Database** (or "Clusters") on the left menu.
2. Next to your cluster, click the **Connect** button.
3. Choose **Drivers** (it may say "Connect your application").
4. You'll see a long line of text that starts with `mongodb+srv://`. Click the
   **copy** icon to copy it. It looks like this:

   ```
   mongodb+srv://shiftadmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

5. **Two small edits to make** to that copied text:
   - Replace `<password>` (including the `< >` symbols) with the password you
     wrote down in step 3c.
   - Add the word `shifttracker` right after the `.net/` part, like this:

     ```
     mongodb+srv://shiftadmin:YourPassword@cluster0.xxxxx.mongodb.net/shifttracker?retryWrites=true&w=majority
     ```

Keep this finished connection string handy — you'll paste it in the next section.

---

## 4. Setting up the project files

The app needs two small settings files, one for each part. These are called
`.env` files (think of them as a notepad of private settings). We'll create them
now.

> **Important:** the file name is exactly `.env` — it starts with a dot and has
> no other name or extension. Use a plain text editor like **Notepad** (Windows)
> or **TextEdit** (Mac) to create them, OR follow the easy terminal method below.

### 4a. The backend settings file (`server/.env`)

This file lives inside the `server` folder.

Create a new file named `.env` inside the `server` folder, and paste in the
following. Then fill in the two blank spots.

```env
PORT=5000
NODE_ENV=development
MONGO_URI=PASTE-YOUR-CONNECTION-STRING-HERE
JWT_SECRET=PUT-ANY-LONG-RANDOM-TEXT-HERE
JWT_EXPIRES_IN=8h
CLIENT_ORIGIN=http://localhost:5173
SEED_ADMIN_NAME=Admin
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=ChangeMe123!
```

**What each line means, in plain English:**

| Line | What it is | What to do |
| --- | --- | --- |
| `PORT` | The "door number" the engine listens on. | Leave it as `5000`. |
| `NODE_ENV` | Tells the app it's running on your computer. | Leave as `development`. |
| `MONGO_URI` | The link to your database. | Paste the connection string from step 3e. |
| `JWT_SECRET` | A secret password the app uses to keep logins secure. | Type a long line of random letters and numbers (the longer the better — just mash the keyboard). Keep it private. |
| `JWT_EXPIRES_IN` | How long a login stays active before asking to sign in again. | Leave as `8h` (8 hours). |
| `CLIENT_ORIGIN` | The address of the screen part of the app. | Leave as `http://localhost:5173`. |
| `SEED_ADMIN_NAME` | The name for your first admin account. | Put your name, or leave as `Admin`. |
| `SEED_ADMIN_EMAIL` | The email you'll use to log in as the admin. | Change to an email you'll remember. |
| `SEED_ADMIN_PASSWORD` | The password you'll use to log in as the admin. | **Change this** to your own password and remember it. |

> **Remember the email and password** in the last two lines — that's how you'll
> log into the app for the first time.

**Easy way to create this file using the terminal** (optional). In your terminal,
make sure you're in the project folder, then type:

```bash
cd server
```

- **Windows:** type `notepad .env` and press Enter. Click "Yes" if it asks to
  create the file. Paste the content above, edit the blanks, then Save and close.
- **Mac:** type `nano .env`, paste the content, press `Control + O` then Enter to
  save, and `Control + X` to exit.

After creating it, go back to the main project folder:

```bash
cd ..
```

### 4b. The frontend settings file (`client/.env`)

This file lives inside the `client` folder.

Create a new file named `.env` inside the `client` folder with just this one line:

```env
VITE_API_URL=
```

**What it means:** this tells the screen where to find the engine. When you run
everything on your own computer, you leave it **empty** (just as shown above) and
it connects automatically. You'll only fill this in later if you put the app
online (see Section 8).

---

## 5. Running the project

Now we'll start the app. You will need **two terminal windows open at the same
time** — one for the engine (backend), one for the screen (frontend). Keep both
running while you use the app.

### 5a. Start the backend (the engine)

In your **first** terminal window, make sure you're in the project folder, then
type these commands **one at a time**, pressing Enter after each:

```bash
cd server
```

```bash
npm install
```

> `npm install` downloads the pieces the engine needs. The first time, it may
> take a couple of minutes. You only need to do this once.

```bash
npm run dev
```

When it's running, you'll see a message like
`Server running ... on port 5000` and `MongoDB connected`. **Leave this window
open.** If you see "MongoDB connected", your database link is working. 🎉

### 5b. Start the frontend (the screen)

Open a **second** terminal window (the same way as before). Go to the project
folder again, then type these **one at a time**:

```bash
cd client
```

```bash
npm install
```

> Again, this downloads what the screen needs and may take a minute the first
> time. Only needed once.

```bash
npm run dev
```

You'll see a message with a web address, usually
`http://localhost:5173`. **Leave this window open too.**

### 5c. Open the app

Open your web browser (Chrome, Edge, Safari, etc.) and go to:

```
http://localhost:5173
```

You should see the ShiftTracker login page. Almost there!

---

## 6. First login

The very first time, there are no accounts yet. We'll create your admin account
automatically using the email and password you chose in `server/.env`.

1. Go back to your **first** terminal (the backend one). To run the setup command
   without stopping the engine, open a **third** terminal window, go to the
   project, and type:

   ```bash
   cd server
   ```

   ```bash
   npm run seed
   ```

2. You'll see a confirmation that the admin account was created. You only need to
   do this **once, ever**.

3. Now go to the app in your browser (`http://localhost:5173`) and log in using:
   - The **email** you set in `SEED_ADMIN_EMAIL`
   - The **password** you set in `SEED_ADMIN_PASSWORD`

You're in! 🎉

> If login says "invalid email or password", double-check you typed the same
> email and password that are written in your `server/.env` file.

---

## 7. How to use the system

### Adding employees (as the admin)

Employees can't sign themselves up — you create their accounts for them.

1. After logging in as the admin, click **Team** in the left menu.
2. Click the **Add Team Member** button (top right).
3. Fill in their **name**, **email**, and a **temporary password**, then click
   **Create**.
4. Give that email and password to your employee so they can log in.

> In the **Team** page you can also **edit** an employee, **view their full
> profile**, or **remove** them. Removing keeps all their past shift records — it
> just hides them and stops them logging in. Use the **Active Only / All Members**
> toggle to show or hide removed employees.

### Starting and ending a shift (as an employee)

1. The employee logs in with the email and password you gave them.
2. They land on their **Dashboard**, which shows a big timer.
3. To clock in, they click **Start Shift**. The timer starts counting.
4. To clock out, they click **End Shift**. A small box pops up asking **how much
   money they earned** during that shift. They type the amount and click
   **Confirm**.
5. The finished shift then appears in their history table, and their totals update.

### Viewing reports (as the admin)

1. Log in as the admin.
2. Click **Overview** in the left menu.
3. Here you can see:
   - **Total team revenue** and revenue this month
   - **How many employees are working right now** (a green dot means "on shift")
   - A **chart** of revenue over the last 30 days
   - A **table** of every employee with their shifts, hours, and revenue
4. To dig into one person, go to **Team**, find them, and click the **eye icon**
   (View Profile) to see all their shifts and stats.

---

## 8. Putting the app online (optional)

Everything above runs the app **only on your own computer**. If you want it
available on the internet so your team can use it from anywhere, you can host it
for free. This part is more advanced — you may want a developer to help, but
here's the simple idea:

- **The engine (backend)** goes on **Railway** → **https://railway.app**
- **The screen (frontend)** goes on **Vercel** → **https://vercel.com**

Both let you sign up for free and connect your project. When you do this, you'll
copy the same settings from your `.env` files into those websites' settings pages,
and you'll put your Railway web address into the frontend's `VITE_API_URL` setting
(the empty line from Section 4b).

> A more detailed, technical version of these deployment steps is in the other
> file, **README.md**, in the same folder. Feel free to hand that to a developer.

---

## Quick troubleshooting

- **"I closed a terminal and the app stopped."** That's normal — both terminal
  windows (backend and frontend) must stay open while you use the app. Just start
  them again with `npm run dev` in each folder.
- **The page won't load at `http://localhost:5173`.** Make sure the frontend
  terminal is still running and shows that address.
- **It says it can't connect / "MongoDB" errors.** Re-check your `MONGO_URI` in
  `server/.env` — the password and the `shifttracker` part especially.
- **Starting fresh next time:** you do **not** need to reinstall or re-seed. Just
  open two terminals and run `npm run dev` in the `server` folder and in the
  `client` folder.

---

That's everything. Once it's set up, daily use is simple: start the two
terminals, open the browser, and log in. Enjoy using ShiftTracker!
