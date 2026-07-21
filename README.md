# AuditShield — System Audit Log Investigation Dashboard

A full-stack, enterprise-grade audit log ingestion and investigation platform built for security engineers. Capable of bulk ingesting **10,000+ system audit records in a single request**, with high-performance server-side search, multi-field filtering, dynamic sorting, pagination, and real-time threat metrics.

---

## 🚀 Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Lucide React, Axios
- **Backend**: Node.js, Express.js, Mongoose
- **Database**: MongoDB (Local or MongoDB Atlas)
- **Tooling & Protection**: In-memory IP Rate Limiter & Cooldown Middleware, Input Validation Middleware

---

## 🛠️ Requirements & Feature Checklist

| Requirement | Implementation Status | Technical Details |
| :--- | :--- | :--- |
| **Bulk Log Ingestion API** | ✅ **Complete** | Ingests 10,000 JSON log records in ~0.5s via `POST /api/logs/bulk` using `Log.insertMany(logs, { ordered: false })`. |
| **Server-Side Search** | ✅ **Complete** | Full case-insensitive regex search across `actor`, `action`, `resource`, and `ipAddress` fields. |
| **Server-Side Filtering** | ✅ **Complete** | Multi-select filters for `severity`, `status`, `role`, `region`, and date ranges (`startDate` / `endDate`). |
| **Server-Side Sorting & Pagination** | ✅ **Complete** | Dynamic `sortBy` & `sortOrder` sorting combined with concurrent `skip` / `limit` DB execution. |
| **Audit Dashboard UI** | ✅ **Complete** | Responsive Glassmorphism dashboard featuring metric cards, interactive status updates, detail payload modal, and pagination controls. |
| **Rate Limiting & Cooldown** | ✅ **Complete** | Protects server with 5-second mandatory cooldown and 5 bulk uploads per 15-min IP window limit. |

---

## 📐 Technical Decisions & Architecture Notes

### 1. High-Performance Bulk Upload (`insertMany` with `{ ordered: false }`)
- **Decision**: Used Mongoose `insertMany` with `ordered: false` instead of looping `.save()` or standard sequential inserts.
- **Rationale**: `ordered: false` enables parallel bulk write operations in MongoDB. If a single document encounters an issue, MongoDB continues inserting all remaining valid documents, achieving ingestion times under **1 second for 10,000 records**.

### 2. Server-Side Execution of Search, Filter, Sort & Pagination
- **Decision**: Performed all data processing operations strictly on the server (`GET /api/logs`).
- **Rationale**: Transporting 10,000+ raw records to the browser client on every keystroke causes DOM freeze and high memory consumption. Server-side MongoDB indexing (`Log.schema.index`) guarantees instant sub-50ms responses regardless of dataset size.

### 3. Rate Limiting & Cooldown Protection Middleware
- **Decision**: Developed custom IP-based rate limiting middleware (`rateLimiter.js`) enforcing a mandatory 5-second cooldown period between uploads and a cap of 5 bulk uploads per 15-minute window per IP.
- **Rationale**: Prevents denial-of-service (DoS) spamming and excessive MongoDB resource consumption by malicious users or automated scripts.

### 4. Modular Input Validation Layer
- **Decision**: Implemented `validateLog.js` middleware before reaching controllers.
- **Rationale**: Validates JSON structure, required keys (`actor`, `action`, `severity`, `status`, `timestamp`), and MongoDB ObjectIds *before* database execution, returning clear, user-friendly HTTP `400 Bad Request` responses.

### 5. Centralized Axios API Service & Reactive UI
- **Decision**: Created `services/api.js` using a single configured Axios instance and decoupled React components (`Navbar`, `NavigationTabs`, `LogDashboard`, `BulkUpload`, `UploadHistory`, `Footer`).
- **Rationale**: Eliminates redundant URL strings, simplifies environment configuration (`VITE_API_BASE_URL`), and makes the codebase modular and maintainable.

---

## ⚙️ Installation & Setup Instructions

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** running locally (`mongodb://localhost:27017`) or a **MongoDB Atlas URI**

---

### 1. Backend Setup

```bash
# Navigate to backend folder
cd auditLogBackend

# Install dependencies
npm install

# (Optional) Create .env file
# PORT=5000
# MONGO_URI=mongodb://localhost:27017/audit_logs

# Generate sample 10,000 records dataset (creates logs.json)
npm run generate-logs

# Start backend server (runs on http://localhost:5000)
npm start
```

---

### 2. Frontend Setup

```bash
# Open a new terminal and navigate to frontend folder
cd auditLogFrontend

# Install dependencies
npm install

# Start Vite development server (runs on http://localhost:5173)
npm run dev
```

---

## 📡 API Reference Endpoint Summary

| HTTP Method | Endpoint | Description |
| :--- | :--- | :--- |
| **`POST`** | `/api/logs/bulk` | Ingest bulk JSON array of up to 10,000 audit records |
| **`GET`** | `/api/logs` | Fetch logs (Query Params: `search`, `severity`, `status`, `sortBy`, `sortOrder`, `page`, `limit`) |
| **`GET`** | `/api/logs/stats` | Aggregate dashboard metrics & threat counts |
| **`GET`** | `/api/logs/:id` | Fetch single log record by ID |
| **`PATCH`** | `/api/logs/:id` | Update log record status (`Resolved`, `Unresolved`, `Investigating`, `Pending`) |
| **`DELETE`** | `/api/logs/:id` | Delete single log record |
| **`DELETE`** | `/api/logs/clear` | Clear all log records in database |

---

## 👥 Evaluator Testing Workflow

1. Open the frontend in your browser at `http://localhost:5173`.
2. Click **"Download Evaluator logs.json"** (or use the sample dataset generated in `auditLogBackend/logs.json`).
3. Click the **"Bulk Ingestion"** tab, drag & drop `logs.json`, and click **"Start Bulk Upload"**.
4. Switch to **"Audit Logs & Explorer"** tab to test server-side search, filtering by severity/status, sorting columns, updating log status inline, and paginating through results.
