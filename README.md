# 📦 Sales Inventory App

A full-stack inventory and sales management system built with modern technologies, featuring real-time analytics and ML-powered stock forecasting.

![Stack](https://img.shields.io/badge/Frontend-React%2018-61DAFB?logo=react)
![Stack](https://img.shields.io/badge/Backend-.NET%208-512BD4?logo=dotnet)
![Stack](https://img.shields.io/badge/Database-SQL%20Server-CC2927?logo=microsoftsqlserver)
![Stack](https://img.shields.io/badge/Analytics-Python%20%2B%20FastAPI-3776AB?logo=python)

## 🚀 Features

- **JWT Authentication** with role-based access control (Admin / User)
- **Product Management** — full CRUD with soft delete, pagination, filters and sorting
- **Sales Management** — create sales with automatic stock deduction, cancel with stock restore
- **Low Stock Alerts** — automatic detection based on configurable minimum thresholds
- **Analytics Dashboard** — sales trends, top products, revenue by category
- **ML Stock Forecast** — predicts days until stockout based on 30-day consumption rate
- **Responsive UI** — clean, professional design with toast notifications and confirm modals

## 🛠️ Tech Stack

### Backend
- **C# .NET 8** Web API
- **Entity Framework Core** with Repository pattern
- **SQL Server** database
- **JWT** authentication with BCrypt password hashing
- **Swagger** API documentation
- Layered architecture: Controllers → Services → Repositories

### Frontend
- **React 18** with Vite
- **React Router** for client-side navigation
- **Context API + useReducer** for global auth state
- **Axios** for HTTP requests with interceptors
- Custom hooks, protected routes, toast notifications

### Analytics Microservice
- **Python FastAPI**
- **pandas + numpy** for data analysis
- **scikit-learn** for ML stock forecast (linear regression)
- **SQLAlchemy** for database connection
- SVG charts built from scratch (no chart libraries)

## 🏗️ Architecture

┌─────────────────┐     REST/JSON     ┌──────────────────────────┐
│  React Frontend │ ◄───────────────► │    .NET 8 Web API        │
│  (port 5173)    │                   │    (port 5130)           │
└─────────────────┘                   │                          │
│                            │  Controllers             │
│ REST/JSON                  │  Services                │
▼                            │  Repositories            │
┌─────────────────┐                   │  Entity Framework        │
│  Python FastAPI │                   └──────────────┬───────────┘
│  (port 8000)    │                                  │
│  pandas + ML    │                          ┌───────▼──────┐
└─────────────────┘ ◄─────────────────────── │  SQL Server  │
└──────────────┘

## 📋 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login, returns JWT token |
| POST | `/api/auth/register` | Register new user |

### Products
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/products` | User | Paginated list with filters |
| GET | `/api/products/{id}` | User | Get by ID |
| GET | `/api/products/low-stock` | User | Products below min stock |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/{id}` | Admin | Update product |
| DELETE | `/api/products/{id}` | Admin | Soft delete |

### Sales
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/sales` | User | Paginated list |
| GET | `/api/sales/{id}` | User | Get by ID |
| POST | `/api/sales` | User | Create sale (deducts stock) |
| DELETE | `/api/sales/{id}/cancel` | Admin | Cancel + restore stock |

### Analytics (Python)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/summary` | Revenue and inventory summary |
| GET | `/analytics/trends` | Daily sales trends |
| GET | `/analytics/top-products` | Best selling products |
| GET | `/analytics/sales-by-category` | Revenue by category |
| GET | `/analytics/stock-forecast` | ML-based stock prediction |

## ⚙️ Setup & Installation

### Prerequisites
- .NET 8 SDK
- SQL Server (Express or full)
- Node.js 18+
- Python 3.11+
- ODBC Driver 17 for SQL Server

### 1. Database
```sql
-- Run database.sql against your SQL Server instance
sqlcmd -S localhost\SQLEXPRESS -i SalesInventory/database.sql
```

### 2. Backend
```bash
cd SalesInventory
dotnet restore
dotnet run
# API: http://localhost:5130
# Swagger: http://localhost:5130/swagger
```

Update `appsettings.json` with your connection string:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost\\SQLEXPRESS;Database=SalesInventoryDB;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# App: http://localhost:5173
```

### 4. Analytics Service
```bash
cd analytics
python -m venv venv
venv\Scripts\activate      # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Default Credentials
| Username | Password | Role |
|----------|----------|------|
| admin | Admin123! | Admin |

## 📁 Project Structure
SalesInventoryApp/
├── SalesInventory/          # .NET 8 Web API
│   ├── Controllers/         # HTTP endpoints
│   ├── Services/            # Business logic
│   ├── Repositories/        # Data access layer
│   ├── Models/              # Domain entities
│   ├── DTOs/                # Request/Response objects
│   ├── Middleware/          # Global error handling
│   └── Data/                # EF Core DbContext
│
├── frontend/                # React 18 + Vite
│   └── src/
│       ├── components/      # Reusable UI components
│       ├── pages/           # Route-level views
│       ├── services/        # API service layer
│       ├── context/         # Global state (Auth)
│       └── hooks/           # Custom React hooks
│
└── analytics/               # Python FastAPI
├── routers/             # API route handlers
├── services/            # pandas + ML logic
└── database.py          # SQLAlchemy connection

## 👨‍💻 Author

**Andrés Navarro**  
Data Analyst → Full Stack Developer  
[GitHub](https://github.com/AndyNavarro77) · [LinkedIn](https://www.linkedin.com/in/andres-navarro-data)