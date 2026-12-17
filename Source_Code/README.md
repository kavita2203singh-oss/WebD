# DevShelf — Technical Reading Tracker

> **MERN Stack (React + Node.js/Express + MongoDB) with Open Library API Integration & Full REST CRUD Operations.**

DevShelf implements a modular tiered architecture enabling developers to search real-world book metadata via the public Open Library API, persist records into a personal shelf database, and manage their complete reading lifecycle (status progression, page tracking, 5-star ratings, and developer notes).

---

## 🏗️ Architecture

```mermaid
flowchart LR
    OL["Open Library API<br/>(Public Search & Covers)"] <-->|"JSON (Debounced 350ms)"| FE["React Client<br/>(Vite, Tailwind CSS)"]
    FE <-->|"REST API"| BE["Node.js / Express<br/>(Controllers & Router)"]
    BE <-->|"Mongoose ODM"| DB["MongoDB<br/>(Atlas / In-Memory Fallback)"]
```

---

## 📋 REST CRUD Matrix

All endpoints are hosted at `/api/books`:

| Operation | Method | Endpoint | Payload / Query | Description | Status Code |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CREATE** | `POST` | `/api/books` | `{ title, author, coverUrl, openLibraryKey, totalPages, status }` | Persists a newly discovered book to the personal shelf | `201 Created` |
| **READ (All)** | `GET` | `/api/books[?status]` | Query param `?status=Want to Read \| Currently Reading \| Completed` | Fetches books filtered by shelf status, ordered by recent activity (`updatedAt: -1`) | `200 OK` |
| **READ (One)** | `GET` | `/api/books/:id` | Path param `:id` | Retrieves complete book document including review notes and progress | `200 OK` / `404` |
| **UPDATE** | `PATCH` | `/api/books/:id` | Partial fields: `{ currentPage, totalPages, rating, notes, status }` | Modifies reading progress percentage, 5-star ratings, notes, or shelf state | `200 OK` / `400` / `404` |
| **DELETE** | `DELETE` | `/api/books/:id` | Path param `:id` | Permanently deletes a book record from the collection | `200 OK` / `404` |

---

## 🗄️ Data Schema (`models/Book.js`)

```javascript
const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, default: 'Unknown Author' },
  coverUrl: { type: String, default: '' },
  openLibraryKey: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Want to Read', 'Currently Reading', 'Completed'],
    default: 'Want to Read'
  },
  currentPage: { type: Number, default: 0, min: 0 },
  totalPages: { type: Number, default: 0, min: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema);
```

---

## 📂 Project Structure

```text
DevShelf/
├── DevShelf Full-Stack Project Specification.pdf  # Project Specification
├── package.json                                  # Root scripts (concurrent dev runner)
├── .gitignore
├── README.md
│
├── backend/
│   ├── .env.example
│   ├── .env
│   ├── package.json
│   ├── server.js                                 # Express server, In-Memory DB fallback, static host
│   ├── models/
│   │   └── Book.js                               # Mongoose Book model
│   └── routes/
│       └── bookRoutes.js                         # REST CRUD route handlers
│
└── frontend/
    ├── package.json
    ├── vite.config.js                            # Vite dev server + /api proxy
    ├── tailwind.config.js                        # Tailwind CSS configuration
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx                               # Main shelf view, statistics, filters
        ├── index.css
        ├── services/
        │   └── api.js                            # REST API client
        └── components/
            ├── Navbar.jsx                        # Header with reading metrics & action buttons
            ├── BookCard.jsx                      # Interactive book card (rating, progress, status)
            ├── SearchModal.jsx                   # Open Library API debounced search & import modal
            └── BookDetailModal.jsx               # Deep-dive view & notes editor
```

---

## 🚀 Quickstart Guide

### Option 1: Run Both Concurrently (Recommended)

From the project root:

```bash
# 1. Install all dependencies (backend + frontend)
npm run install:all

# 2. Run both backend (port 5000) and frontend (port 5173) simultaneously
npm run dev
```

- Open **Frontend**: [http://localhost:5173](http://localhost:5173)
- Backend **API**: [http://localhost:5000/api/books](http://localhost:5000/api/books)
- Backend **Health**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

### Option 2: Run Separately (Per Specification)

#### 1. Backend Server
```bash
cd backend
npm install
npm run dev
# Backend runs on http://localhost:5000
```

#### 2. Frontend Client
```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173 (Vite with proxy to port 5000)
```

---

### Option 3: Production Build & Unified Server
```bash
# Build frontend
cd frontend
npm run build

# Start backend (serves both API and frontend bundle on port 5000)
cd ../backend
npm start
# Visit http://localhost:5000
```

---

## ⚙️ Database Configuration

By default, DevShelf boots with an **automatic in-memory MongoDB** (`mongodb-memory-server`) so you can test and use the application immediately **without needing local `mongod` or Docker installed**.

To connect to **MongoDB Atlas** or an external database:
1. Open `backend/.env`
2. Set your `MONGO_URI`:
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/devshelf?retryWrites=true&w=majority
PORT=5000
```
3. Restart the backend server.
