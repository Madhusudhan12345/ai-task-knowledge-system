# AI-Powered Task & Knowledge Management System

A full-stack system where admins build a knowledge base and users search it with AI-powered semantic search, while managing tasks with role-based access control.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python · FastAPI |
| Database | MySQL · SQLAlchemy ORM |
| AI / Search | sentence-transformers (`all-MiniLM-L6-v2`) · FAISS |
| Auth | JWT (`python-jose`) · bcrypt |
| Frontend | React 18 · Vite · Tailwind CSS |

---

## Features

- **JWT Authentication** — secure login/register with token-based auth
- **RBAC** — Admin and User roles; routes protected per role
- **Document Upload** — `.txt` / `.pdf` files stored and indexed automatically
- **Semantic Search** — embedding-based similarity search (no LLM API required)
- **Task Management** — Admin creates/assigns tasks; users update status
- **Dynamic Filtering** — `/tasks?status=completed&assigned_to=1`
- **Activity Logging** — every login, upload, search, and task update is logged
- **Analytics** — task counts, status breakdown, top search queries

---

## Project Structure

```
project/
├── backend/
│   ├── app/
│   │   ├── api/           # Route handlers (auth, tasks, documents, search, analytics, users)
│   │   ├── core/          # JWT, password hashing, RBAC, settings
│   │   ├── db/            # SQLAlchemy engine, FAISS manager, DB seeder
│   │   ├── models/        # SQLAlchemy ORM models
│   │   ├── schemas/       # Pydantic request/response schemas
│   │   └── services/      # Business logic layer
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── api/           # Axios client + all API calls
│       ├── context/       # AuthContext (global user state)
│       ├── pages/         # Login, Register, Dashboard, Tasks, Documents, Search, Analytics
│       └── components/    # Layout with sidebar navigation
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+
- MySQL 8.0+

### 1. MySQL Database

```sql
CREATE DATABASE taskdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend

```bash
cd backend

# Copy and configure environment
cp .env.example .env
# Edit .env — update DATABASE_URL with your MySQL credentials

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the server (tables and seed data created automatically on startup)
uvicorn main:app --reload --port 8000
```

The backend auto-creates all tables and seeds:
- **Admin**: `admin@example.com` / `admin123`
- **User**: `user@example.com` / `user123`

API docs available at: http://localhost:8000/docs

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

---

## API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/login` | — | Login, returns JWT |
| POST | `/auth/register` | — | Register new user |
| GET | `/tasks` | User+ | List tasks (filterable) |
| POST | `/tasks` | Admin | Create task |
| PATCH | `/tasks/{id}` | User+ | Update task status |
| DELETE | `/tasks/{id}` | Admin | Delete task |
| GET | `/documents` | User+ | List documents |
| POST | `/documents` | Admin | Upload document |
| DELETE | `/documents/{id}` | Admin | Delete document |
| GET | `/search?q=...` | User+ | Semantic search |
| GET | `/analytics` | User+ | Analytics summary |
| GET | `/users` | Admin | List all users |
| GET | `/users/me` | User+ | Current user info |

### Dynamic Filtering Examples

```
GET /tasks?status=completed
GET /tasks?status=pending&assigned_to=2
GET /tasks?created_by=1
GET /search?q=project+deadline&top_k=10
```

---

## AI Implementation

Semantic search is implemented entirely locally — no external LLM API:

1. **Embedding Model**: `sentence-transformers/all-MiniLM-L6-v2` (384-dim vectors)
2. **Vector Store**: FAISS `IndexFlatL2` — persisted to disk across restarts
3. **Chunking**: Documents are split into 500-char chunks before indexing
4. **Query Flow**: query → embed → FAISS similarity search → return top-k chunks with relevance score

---

## Database Schema

```
roles          → id, name
users          → id, name, email, hashed_password, role_id (FK → roles)
tasks          → id, title, description, status, assigned_to (FK → users), created_by (FK → users)
documents      → id, filename, original_name, content, file_size, uploaded_by (FK → users)
activity_logs  → id, user_id (FK → users), action, metadata (JSON), created_at
```
