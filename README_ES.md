# 📦 Sales Inventory App

Sistema de gestión de inventario y ventas full stack con dashboard analítico y predicción de stock basada en ML.

![Stack](https://img.shields.io/badge/Frontend-React%2018-61DAFB?logo=react)
![Stack](https://img.shields.io/badge/Backend-.NET%208-512BD4?logo=dotnet)
![Stack](https://img.shields.io/badge/Database-SQL%20Server-CC2927?logo=microsoftsqlserver)
![Stack](https://img.shields.io/badge/Analytics-Python%20%2B%20FastAPI-3776AB?logo=python)

## 🚀 Funcionalidades

- **Autenticación JWT** con control de acceso por roles (Admin / User)
- **Gestión de productos** — CRUD completo con soft delete, paginación, filtros y ordenamiento
- **Gestión de ventas** — creación con descuento automático de stock, cancelación con restauración
- **Alertas de stock bajo** — detección automática basada en umbrales mínimos configurables
- **Dashboard analítico** — tendencias de ventas, top productos, revenue por categoría
- **Predicción de stock con ML** — estima días hasta desabastecimiento según tasa de consumo
- **UI profesional** — diseño limpio con toast notifications y modales de confirmación

## 🛠️ Stack tecnológico

### Backend
- **C# .NET 8** Web API
- **Entity Framework Core** con patrón Repository
- **SQL Server**
- **JWT** con hashing de contraseñas BCrypt
- **Swagger** para documentación de la API
- Arquitectura en capas: Controllers → Services → Repositories

### Frontend
- **React 18** con Vite
- **React Router** para navegación client-side
- **Context API + useReducer** para estado global de autenticación
- **Axios** con interceptors para llamadas HTTP
- Custom hooks, rutas protegidas, toast notifications

### Microservicio Analytics
- **Python FastAPI**
- **pandas + numpy** para análisis de datos
- **scikit-learn** para predicción de stock (regresión lineal)
- **SQLAlchemy** para conexión a la base de datos
- Gráficos SVG construidos desde cero sin librerías externas

## 🏗️ Arquitectura

┌─────────────────┐     REST/JSON     ┌──────────────────────────┐
│  React Frontend │ ◄───────────────► │    .NET 8 Web API        │
│  (puerto 5173)  │                   │    (puerto 5130)         │
└─────────────────┘                   │                          │
│                            │  Controllers             │
│ REST/JSON                  │  Services                │
▼                            │  Repositories            │
┌─────────────────┐                   │  Entity Framework        │
│  Python FastAPI │                   └──────────────┬───────────┘
│  (puerto 8000)  │                                  │
│  pandas + ML    │                          ┌───────▼──────┐
└─────────────────┘ ◄─────────────────────── │  SQL Server  │
└──────────────┘

## 📋 Endpoints de la API

### Auth
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login, devuelve token JWT |
| POST | `/api/auth/register` | Registrar nuevo usuario |

### Products
| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/api/products` | User | Lista paginada con filtros |
| GET | `/api/products/{id}` | User | Obtener por ID |
| GET | `/api/products/low-stock` | User | Productos bajo stock mínimo |
| POST | `/api/products` | Admin | Crear producto |
| PUT | `/api/products/{id}` | Admin | Actualizar producto |
| DELETE | `/api/products/{id}` | Admin | Soft delete |

### Sales
| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| GET | `/api/sales` | User | Lista paginada |
| GET | `/api/sales/{id}` | User | Obtener por ID |
| POST | `/api/sales` | User | Crear venta (descuenta stock) |
| DELETE | `/api/sales/{id}/cancel` | Admin | Cancelar + restaurar stock |

### Analytics (Python)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/analytics/summary` | Resumen de revenue e inventario |
| GET | `/analytics/trends` | Tendencias de ventas diarias |
| GET | `/analytics/top-products` | Productos más vendidos |
| GET | `/analytics/sales-by-category` | Revenue por categoría |
| GET | `/analytics/stock-forecast` | Predicción de stock con ML |

## ⚙️ Instalación y configuración

### Requisitos previos
- .NET 8 SDK
- SQL Server (Express o completo)
- Node.js 18+
- Python 3.11+
- ODBC Driver 17 for SQL Server

### 1. Base de datos
```sql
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

Actualizá `appsettings.json` con tu connection string:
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

### 4. Microservicio Analytics
```bash
cd analytics
python -m venv venv
venv\Scripts\activate
pip install fastapi uvicorn pandas numpy scikit-learn pyodbc sqlalchemy
uvicorn main:app --reload --port 8000
```

### Credenciales por defecto
| Usuario | Contraseña | Rol |
|---------|-----------|-----|
| admin | Admin123! | Admin |

## 📁 Estructura del proyecto

SalesInventoryApp/
├── SalesInventory/          # .NET 8 Web API (Backend)
│   ├── Controllers/         # Endpoints HTTP
│   ├── Services/            # Lógica de negocio
│   ├── Repositories/        # Capa de acceso a datos
│   ├── Models/              # Entidades del dominio
│   ├── DTOs/                # Objetos de transferencia
│   ├── Middleware/          # Manejo global de errores
│   └── Data/                # DbContext de EF Core
│
├── frontend/                # React 18 + Vite
│   └── src/
│       ├── components/      # Componentes reutilizables
│       ├── pages/           # Vistas por ruta
│       ├── services/        # Capa de llamadas a la API
│       ├── context/         # Estado global (Auth)
│       └── hooks/           # Custom React hooks
│
└── analytics/               # Python FastAPI
├── routers/             # Manejadores de rutas
├── services/            # Lógica pandas + ML
└── database.py          # Conexión SQLAlchemy

## 👨‍💻 Autor

**Andrés Navarro**  
Analista de Datos → Desarrollador Full Stack  
[GitHub](https://github.com/AndyNavarro77) · [LinkedIn](https://www.linkedin.com/in/andres-navarro-data)