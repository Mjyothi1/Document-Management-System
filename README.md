# Document Management System (DMS)

A production-level DMS built with the **MEAN stack** — MongoDB, Express 5, Angular 19, Node.js.

---

## Features

| Feature | Details |
|---|---|
| Auth | JWT login/register, bcrypt hashing, role-based (admin / user) |
| Document Upload | PDF, Word, Excel, Images, Text — stored locally via multer |
| Metadata | Name, tags, owner, size, MIME type, upload date |
| Permission System | Owner / VIEW / EDIT / NONE — middleware-enforced per route |
| Sharing | Share by email, update or revoke access, shared-with list |
| Version Control | Every update creates a new version, full history with download |
| Search & Filter | Regex search on name/tags, My Docs vs Shared pages |
| Pagination | Server-side pagination on all document lists |
| Starring | Star/unstar documents, starred section on dashboard |
| Recent Activity | 10 most recently accessed documents on dashboard |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js 20, Express 5, Mongoose 9 |
| Database | MongoDB 7 (local) |
| Auth | JWT (jsonwebtoken), bcryptjs |
| File Upload | Multer (10 MB limit, type whitelist) |
| Frontend | Angular 19 (standalone components), Bootstrap 5.3 |

---

## Project Structure

```
DMS/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── documentController.js
│   │   └── shareController.js
│   ├── middlewares/
│   │   ├── auth.js          ← JWT verifier, loads req.user from DB
│   │   ├── permission.js    ← checkPermission('VIEW'|'EDIT')
│   │   └── upload.js        ← multer with file-type whitelist
│   ├── models/
│   │   ├── User.js          ← bcrypt hashing pre-save hook
│   │   └── Document.js      ← embedded versions[] + sharedWith[]
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── documentRoutes.js
│   │   └── shareRoutes.js
│   ├── uploads/             ← created at runtime
│   ├── .env
│   └── index.js
│
└── frontend/src/app/
    ├── core/
    │   ├── guards/auth.guard.ts
    │   ├── interceptors/auth.interceptor.ts
    │   └── services/
    │       ├── auth.service.ts
    │       └── document.service.ts
    └── components/
        ├── navbar/
        ├── login/
        ├── register/
        ├── dashboard/
        ├── my-documents/
        ├── shared-with-me/
        ├── upload/
        └── document-detail/
```

---

## Setup

### Prerequisites
- Node.js >= 18
- MongoDB running locally on `127.0.0.1:27017`

### 1. Backend

```bash
cd backend
npm install
npm start
# Runs on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm start
# Runs on http://localhost:4200
```

---

## API Reference

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/documents              — my documents (search, page, limit)
POST   /api/documents/upload       — upload new document
GET    /api/documents/shared       — shared with me
GET    /api/documents/recent       — recently accessed
GET    /api/documents/starred      — starred docs

GET    /api/documents/:id                              VIEW
PUT    /api/documents/:id                              EDIT  (name, tags)
DELETE /api/documents/:id                              owner/admin
PUT    /api/documents/:id/star                         VIEW
POST   /api/documents/:id/version                      EDIT
GET    /api/documents/:id/download                     VIEW
GET    /api/documents/:id/versions/:versionId/download VIEW

POST   /api/documents/:id/share            owner only
PUT    /api/documents/:id/share/:userId    owner only
DELETE /api/documents/:id/share/:userId    owner only
```

---

## Permission Matrix

| Actor | GET | Update metadata | Upload version | Delete | Share |
|---|---|---|---|---|---|
| Admin | ✓ | ✓ | ✓ | ✓ | ✓ |
| Owner | ✓ | ✓ | ✓ | ✓ | ✓ |
| EDIT  | ✓ | ✓ | ✓ | ✗ | ✗ |
| VIEW  | ✓ | ✗ | ✗ | ✗ | ✗ |
| NONE  | ✗ | ✗ | ✗ | ✗ | ✗ |

---

## Sample Credentials

Register via the UI or POST `/api/auth/register`:

```json
{ "name": "Admin User", "email": "admin@dms.com", "password": "admin123", "role": "admin" }
{ "name": "Alice",      "email": "alice@dms.com", "password": "alice123" }
{ "name": "Bob",        "email": "bob@dms.com",   "password": "bob123" }
```

---

## Environment Variables (`backend/.env`)

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/dms_db
JWT_SECRET=supersecret_jwt_key_dms
```
