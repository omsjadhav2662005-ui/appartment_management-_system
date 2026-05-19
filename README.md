# 🏛️ Apartment Management System

A full-featured **MERN Stack** admin portal — MongoDB **Atlas** edition.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS, Recharts |
| Backend | Node.js, Express.js |
| Database | **MongoDB Atlas** (cloud-hosted) |
| Auth | JWT (JSON Web Tokens) |
| HTTP | Axios |

---

## ☁️ MongoDB Atlas Setup (Required First)

### Step 1 — Create a Free Cluster
1. Go to **https://cloud.mongodb.com** and sign in / sign up
2. Click **"Build a Database"** → choose **M0 Free Tier**
3. Select a cloud provider & region → click **"Create"**

### Step 2 — Create a Database User
1. In the left sidebar → **Database Access** → **Add New Database User**
2. Set **Username** and **Password** (save these!)
3. Set privileges to **"Read and Write to Any Database"** → click **Add User**

### Step 3 — Whitelist Your IP
1. In the left sidebar → **Network Access** → **Add IP Address**
2. Click **"Allow Access From Anywhere"** (adds `0.0.0.0/0`) for development
   > ⚠️ For production, add only your server's specific IP
3. Click **Confirm**

### Step 4 — Get Your Connection String
1. Go to **Database** → click **Connect** on your cluster
2. Choose **"Drivers"** → select **Node.js**
3. Copy the connection string — it looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

---

## ⚙️ Project Setup

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Edit `backend/.env` — paste your Atlas connection string:

```env
PORT=5000

# Replace <username>, <password>, and <cluster> with your real Atlas values
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/apartment_ms?retryWrites=true&w=majority

JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

> 💡 The database name `apartment_ms` at the end of the URI will be **auto-created** by Atlas when data is first inserted — no manual creation needed.

### 3. Seed the Database

```bash
cd backend
npm run seed
```

Output you should see:
```
✅ MongoDB Atlas Connected: cluster0.xxxxx.mongodb.net
📦 Database: apartment_ms
🗑️  Cleared existing data
✅ Admin created — username: admin | password: admin123
✅ 3 wings created
✅ 36 flats created
✅ ~25 residents created
✅ 10 vehicles created
✅ 75 maintenance bills created
✅ 75 water bills created
🎉 Seed completed successfully!
```

### 4. Run the Application

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# → http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# → http://localhost:5173
```

### 5. Login

Open `http://localhost:5173`

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

---

## 🗺️ API Endpoints

All routes except `/api/auth/login` require `Authorization: Bearer <token>` header.

| Module | Base Route |
|--------|-----------|
| Auth | `/api/auth` |
| Dashboard | `/api/dashboard` |
| Wings | `/api/wings` |
| Flats | `/api/flats` |
| Residents | `/api/residents` |
| Vehicles | `/api/vehicles` |
| Maintenance | `/api/maintenance` |
| Water Bills | `/api/waterbills` |

---

## 📁 Project Structure

```
backend/
├── config/db.js          ← MongoDB Atlas connection
├── controllers/          ← Business logic for all 8 modules
├── middleware/           ← JWT auth + error handler
├── models/               ← 7 Mongoose schemas
├── routes/               ← Express route definitions
├── utils/seed.js         ← Demo data seeder
├── .env                  ← ⚠️ Set your Atlas URI here
└── server.js

frontend/
└── src/
    ├── pages/            ← Dashboard, Wings, Flats, Residents, Vehicles, Bills, Reports
    ├── components/       ← Sidebar, Navbar, UI components
    ├── context/          ← Auth context (JWT)
    └── services/api.js   ← All Axios API calls
```

---

## 🔒 Security Notes

- Never commit `.env` to version control
- In production: restrict Atlas Network Access to your server IP only
- Change `JWT_SECRET` to a strong random string before deploying
- Change the default admin password after first login

---

*Built with MERN Stack — MongoDB Atlas · Express · React · Node.js*
