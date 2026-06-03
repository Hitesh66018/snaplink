# SnapLink — URL Shortener

A full-stack URL shortener with custom aliases, click tracking, and a clean dashboard.

**Tech Stack:** HTML · CSS · JavaScript · Node.js · Express · MongoDB

---

## Project Structure

```
snaplink/
├── frontend/
│   ├── index.html       # Main UI
│   ├── style.css        # All styles
│   └── app.js           # Frontend logic + API calls
├── backend/
│   ├── server.js        # Express app entry point
│   ├── models/
│   │   └── Url.js       # Mongoose schema
│   ├── routes/
│   │   └── url.js       # All API routes
│   ├── .env.example     # Environment variable template
│   └── package.json
├── vercel.json          # Vercel deployment config
└── README.md
```

---

## Features

- Shorten any URL to a compact link
- Custom alias support (e.g. `snaplink.io/my-link`)
- Click tracking per link
- Analytics dashboard (total links, total clicks, top link)
- Delete links
- REST API with full CRUD

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/url/shorten` | Create short URL |
| GET | `/api/url/all` | Get all URLs |
| GET | `/api/url/:id` | Get single URL by ID |
| DELETE | `/api/url/:id` | Delete a URL |
| GET | `/api/url/redirect/:code` | Redirect + track click |

---

## Local Setup

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/snaplink.git
cd snaplink
```

### 2. Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your MongoDB URI
npm run dev
```

Backend runs at: `http://localhost:5000`

### 3. Open Frontend
Just open `frontend/index.html` in your browser.
Or use VS Code Live Server extension (right-click → Open with Live Server).

---

## MongoDB Atlas Setup (Free)

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free cluster
3. Click **Connect** → **Connect your application**
4. Copy the connection string
5. Replace `<username>` and `<password>` in your `.env` file

---

## Deploy Backend on Render (Free)

1. Go to [https://render.com](https://render.com) and sign up
2. Click **New** → **Web Service**
3. Connect your GitHub repo
4. Set:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add Environment Variables:
   - `MONGO_URI` → your MongoDB Atlas connection string
   - `BASE_URL` → your Render URL (e.g. `https://snaplink-api.onrender.com`)
6. Deploy!

---

## Deploy Frontend on Vercel (Free)

1. Go to [https://vercel.com](https://vercel.com) and sign up
2. Click **Add New Project**
3. Import your GitHub repo
4. Vercel auto-detects `vercel.json` — just click **Deploy**
5. After deploy, open `frontend/app.js` and update:
   ```js
   const API_BASE = 'https://YOUR-RENDER-URL.onrender.com/api/url';
   ```
6. Redeploy!

---

## Resume Bullet Point

> *"Built SnapLink, a full-stack URL shortener with custom alias support, real-time click analytics, and a RESTful API using HTML/CSS/JS, Node.js, Express, and MongoDB — deployed frontend on Vercel and backend on Render."*
