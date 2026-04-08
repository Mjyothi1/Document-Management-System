# Document Management System (DMS)

A production-level **Document Management System** built with the **MEAN Stack**
(MongoDB, Express.js, Angular, Node.js), inspired by real-world tools like
**Google Drive** and **SharePoint**.

---

## Project Overview

This DMS allows users to upload, manage, search, and share documents securely.
It implements role-based access control, version history, and a real-world
sharing model — similar to how Google Drive handles permissions
(View / Edit / Owner).

---

## Key Features

| # | Feature | Description |
|---|---|---|
| 1 | **Document Upload** | Upload PDFs, images, Word, Excel, text files (max 10 MB) |
| 2 | **Tagging & Categorization** | Tag documents with keywords; displayed as visual badges |
| 3 | **Search & Filter** | Search by document name or tags using efficient regex queries |
| 4 | **User Permissions** | Owner / VIEW / EDIT / NONE — enforced on every API route |
| 5 | **Version Control** | Every update creates a new version; full history with individual downloads |
| 6 | **Authentication** | JWT-based login & register with bcrypt password hashing |
| 7 | **Role-Based Access** | Admin (unrestricted) and User roles |
| 8 | **Sharing System** | Share documents by email; update or revoke access at any time |
| 9 | **Responsive UI** | Mobile-first design built with Bootstrap 5 — works on all screen sizes |
| 10 | **Starred Documents** | Star/unstar favourites; starred section on dashboard |
| 11 | **Recent Activity** | Dashboard shows the 10 most recently accessed documents |
| 12 | **Pagination** | Server-side pagination on all document listing pages |
| 13 | **Admin Panel** | Admin dashboard: user list, all documents, delete any user or document |
| 14 | **Toast Notifications** | Non-blocking success/error/info/warning toasts for every action |
| 15 | **File Preview** | In-browser preview for images and PDFs on the document detail page |
| 16 | **Chip Tag Input** | Add/remove tags with Enter or comma key on the upload form |

---

## Must-Have Features Checklist

- [x] Responsive Web Pages (Bootstrap 5 — mobile-first)
- [x] Authentication (JWT + bcrypt)
- [x] Document Upload (PDF, images, Word, Excel, Text)
- [x] Tagging & Search (chip tag input, regex search)
- [x] User Permissions (VIEW / EDIT / NONE)
- [x] Version Control (per-version downloads)
- [x] Admin Panel (manage all users & documents)
- [x] Toast Notifications (all user actions)
- [x] File Preview (images & PDFs in-browser)
- [x] Share Modal (share by email, update/revoke permissions)

---

## Real-World Relevance

| This DMS | Inspired By |
|---|---|
| Upload + tag documents | Google Drive file organization |
| Share with VIEW / EDIT permissions | Google Drive sharing modal |
| Version history & download | SharePoint document versions |
| Role-based access (Admin / User) | SharePoint site permissions |
| Recent activity dashboard | Google Drive "Recent" view |

---

## Tech Stack & Versions

| Layer | Technology | Version |
|---|---|---|
| Runtime | Node.js | >= 18.x (tested on v20) |
| Backend Framework | Express.js | 5.2.x |
| Database | MongoDB | >= 6.x (tested on v7) |
| ODM | Mongoose | 9.x |
| Auth | jsonwebtoken | 9.x |
| Password Hashing | bcryptjs | 3.x |
| File Upload | Multer | 2.x |
| Frontend Framework | Angular | 19.x |
| UI Library | Bootstrap | 5.3.x |
| Package Manager | npm | >= 9.x |

---

## Project Structure

```
DMS/
├── backend/
│   ├── config/
│   │   └── db.js                  ← MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      ← register, login, getMe
│   │   ├── documentController.js  ← upload, CRUD, star, versions, download
│   │   ├── shareController.js     ← share, update permission, remove access
│   │   └── adminController.js     ← stats, user list, all documents, delete
│   ├── middlewares/
│   │   ├── auth.js                ← JWT verifier → req.user
│   │   ├── permission.js          ← checkPermission('VIEW' | 'EDIT')
│   │   ├── adminOnly.js           ← role === 'admin' guard
│   │   └── upload.js              ← multer, 10 MB limit, type whitelist
│   ├── models/
│   │   ├── User.js                ← bcrypt pre-save hook
│   │   └── Document.js            ← embedded versions[] + sharedWith[]
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── documentRoutes.js
│   │   ├── shareRoutes.js
│   │   └── adminRoutes.js         ← /api/admin/* (admin-only)
│   ├── uploads/                   ← auto-created at runtime
│   ├── seed.js                    ← creates demo users
│   ├── .env
│   └── index.js
│
└── frontend/
    └── src/app/
        ├── core/
        │   ├── guards/
        │   │   ├── auth.guard.ts             ← redirects to /login
        │   │   └── admin.guard.ts            ← admin-only route guard
        │   ├── interceptors/auth.interceptor.ts ← auto Bearer token
        │   └── services/
        │       ├── auth.service.ts
        │       ├── document.service.ts
        │       └── toast.service.ts          ← BehaviorSubject toast system
        └── components/
            ├── navbar/            ← top navigation bar
            ├── login/             ← sign in page
            ├── register/          ← register page
            ├── dashboard/         ← real stats + starred + recent activity
            ├── my-documents/      ← owned docs: search, paginate, delete
            ├── shared-with-me/    ← docs others shared with you
            ├── upload/            ← upload form with chip tag input
            ├── document-detail/   ← preview, versions, share modal
            ├── admin/             ← admin panel: users + all documents
            └── toast/             ← fixed-position toast renderer
```

---

## Pages & Screenshots

| Page | Route | Description |
|---|---|---|
| Login | `/login` | JWT sign-in form |
| Register | `/register` | New account creation |
| Dashboard | `/dashboard` | Starred docs + recent activity table |
| My Documents | `/my-documents` | All owned docs — search, star, delete, paginate |
| Shared With Me | `/shared-with-me` | Documents others shared; shows VIEW/EDIT badge |
| Upload | `/upload` | Name, tags, file picker |
| Document Detail | `/document/:id` | Metadata, version history, share modal, image/PDF preview |
| Admin | `/admin` | User management, all documents, delete capability (admin only) |

> Screenshots of all pages are included in the **screenshots/** folder
> submitted with this assignment.

---

## Local Setup Guide

### Prerequisites

| Tool | Install From | Min Version |
|---|---|---|
| Node.js + npm | https://nodejs.org | Node 18, npm 9 |
| MongoDB | https://www.mongodb.com/try/download/community | 6.x |
| Angular CLI | `npm install -g @angular/cli` | 19.x |
| Git | https://git-scm.com | any |

---

### Step 1 — Clone the repository

```bash
git clone https://github.com/Mjyothi1/Document-Management-System.git
cd Document-Management-System
```

---

### Step 2 — Start MongoDB

```bash
# Windows — start as service
net start MongoDB

# OR run manually
mongod --dbpath "C:\data\db"
```

---

### Step 3 — Backend setup

```bash
cd backend
npm install
```

Configure environment (already included as `.env`):
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/dms_db
JWT_SECRET=supersecret_jwt_key_dms
```

Seed demo users (run once):
```bash
node seed.js
```

Start the backend server:
```bash
npm start
# API running at http://localhost:5000
```

---

### Step 4 — Frontend setup

Open a **new terminal**:

```bash
cd frontend
npm install
npm start
# App running at http://localhost:4200
```

---

### Step 5 — Open in browser

```
http://localhost:4200
```

---

## Demo Login Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** | admin@dms.com | admin123 |
| User | alice@dms.com | alice123 |
| User | bob@dms.com | bob123 |

> Admin has unrestricted access to all documents.
> Use Alice and Bob accounts to test the sharing and permission features.

---

## API Reference

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/documents              my documents (search, page, limit)
POST   /api/documents/upload       upload new document
GET    /api/documents/shared       shared with me
GET    /api/documents/recent       recently accessed
GET    /api/documents/starred      starred documents

GET    /api/documents/:id                               VIEW permission
PUT    /api/documents/:id                               EDIT permission
DELETE /api/documents/:id                               owner / admin only
PUT    /api/documents/:id/star                          VIEW permission
POST   /api/documents/:id/version                       EDIT permission
GET    /api/documents/:id/download                      VIEW permission
GET    /api/documents/:id/versions/:versionId/download  VIEW permission

POST   /api/documents/:id/share             owner only
PUT    /api/documents/:id/share/:userId     owner only
DELETE /api/documents/:id/share/:userId     owner only

GET    /api/admin/stats                     admin only — totalUsers, totalDocuments, totalAdmins
GET    /api/admin/users                     admin only — all users with document count
GET    /api/admin/documents                 admin only — all documents (searchable, paginated)
DELETE /api/admin/users/:id                 admin only — delete user
DELETE /api/admin/documents/:id             admin only — delete document + file
```

---

## Permission Matrix

| Actor | View/Download | Edit Metadata | Upload Version | Delete | Share |
|---|---|---|---|---|---|
| Admin | ✅ | ✅ | ✅ | ✅ | ✅ |
| Owner | ✅ | ✅ | ✅ | ✅ | ✅ |
| EDIT  | ✅ | ✅ | ✅ | ❌ | ❌ |
| VIEW  | ✅ | ❌ | ❌ | ❌ | ❌ |
| NONE  | ❌ | ❌ | ❌ | ❌ | ❌ |

---

## Environment Variables

File: `backend/.env`

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/dms_db
JWT_SECRET=supersecret_jwt_key_dms
```
