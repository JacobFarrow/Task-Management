# ⬡ TaskPortal

A full-stack **Task and Project Management Portal** built with **ASP.NET Core Web API** (C#) and **React + TypeScript**. Features JWT authentication, multi-project Kanban boards, and full CRUD task management across three stages: **To Do**, **In Progress**, and **Completed**.

---

## 🗂 Project Structure

```
TaskPortal/
├── backend/                     # ASP.NET Core Web API
│   ├── Controllers/
│   │   ├── AuthController.cs    # Register / Login → JWT
│   │   ├── ProjectsController.cs
│   │   └── TasksController.cs
│   ├── Data/
│   │   └── AppDbContext.cs      # EF Core + Identity DbContext
│   ├── DTOs/
│   │   └── Dtos.cs              # Request/response records
│   ├── Models/
│   │   ├── AppUser.cs           # Identity user
│   │   ├── Project.cs
│   │   └── TaskItem.cs          # Stage + Priority enums
│   ├── Services/
│   │   └── TokenService.cs      # JWT generation
│   ├── Migrations/              # EF Core migrations (auto-generated)
│   ├── Program.cs               # DI, middleware, Swagger setup
│   ├── appsettings.json
│   └── TaskPortal.API.csproj
│
├── frontend/                    # React + TypeScript (Vite)
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.tsx  # Global auth state + token storage
│   │   ├── pages/
│   │   │   ├── AuthPage.tsx     # Login / Register
│   │   │   ├── ProjectsPage.tsx # Dashboard with project CRUD
│   │   │   └── BoardPage.tsx    # Kanban board with drag & drop
│   │   ├── services/
│   │   │   └── api.ts           # Typed fetch wrapper for all endpoints
│   │   ├── App.tsx              # Router + protected routes
│   │   ├── main.tsx
│   │   └── index.css            # Global dark theme styles
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── setup.sh                     # One-command setup script
├── .gitignore
└── README.md
```

---

## 🔧 Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | ASP.NET Core 8 Web API (C#) |
| **ORM** | Entity Framework Core 8 |
| **Database** | SQLite (via EF Core) |
| **Auth** | ASP.NET Core Identity + JWT Bearer |
| **API Docs** | Swagger / OpenAPI |
| **Frontend** | React 18 + TypeScript |
| **Bundler** | Vite |
| **Routing** | React Router v6 |
| **Styling** | Custom CSS (dark theme, no UI library) |

---

## 🚀 Getting Started

### Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/)
- [EF Core CLI tools](https://learn.microsoft.com/en-us/ef/core/cli/dotnet):
  ```bash
  dotnet tool install --global dotnet-ef
  ```

### One-command setup

```bash
chmod +x setup.sh
./setup.sh
```

### Manual setup

**Backend:**
```bash
cd backend
dotnet restore
dotnet ef migrations add InitialCreate --output-dir Migrations
dotnet ef database update
dotnet run
```

**Frontend** (separate terminal):
```bash
cd frontend
npm install
npm run dev
```

### URLs

| Service | URL |
|---|---|
| React App | http://localhost:5173 |
| ASP.NET API | http://localhost:5000 |
| Swagger UI | http://localhost:5000/swagger |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account, returns JWT |
| POST | `/api/auth/login` | Sign in, returns JWT |

### Projects *(JWT required)*
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/projects` | List all projects for current user |
| GET | `/api/projects/{id}` | Get project by ID |
| POST | `/api/projects` | Create new project |
| PUT | `/api/projects/{id}` | Update project |
| DELETE | `/api/projects/{id}` | Delete project + all tasks |

### Tasks *(JWT required)*
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/projects/{pid}/tasks` | List tasks for a project |
| GET | `/api/projects/{pid}/tasks/{id}` | Get single task |
| POST | `/api/projects/{pid}/tasks` | Create task |
| PUT | `/api/projects/{pid}/tasks/{id}` | Update task |
| PATCH | `/api/projects/{pid}/tasks/{id}/move` | Move task to new stage |
| DELETE | `/api/projects/{pid}/tasks/{id}` | Delete task |

---

## ✨ Features

- **JWT Authentication** — secure register/login; token stored in localStorage; all API routes protected
- **Project Management** — create, edit, delete, and color-code multiple projects
- **Kanban Board** — drag-and-drop tasks between **To Do**, **In Progress**, and **Completed**
- **Task CRUD** — title, description, priority (Low/Medium/High), and optional due date
- **Overdue Indicators** — due dates highlight red when past deadline and task is not completed
- **Ownership Scoping** — users only ever see their own projects and tasks
- **Auto-migration** — database created and migrated automatically on first run
- **Swagger UI** — full interactive API docs with JWT auth support

---

## 🏗 Architecture Notes

### Backend
- **Controllers** are thin — they validate auth, delegate to EF, and return DTOs
- **Identity** is layered on top of EF Core using `IdentityDbContext<AppUser>`
- **JWT** tokens are stateless HS256, validated on every request
- **Cascade deletes** ensure tasks are removed when a project is deleted
- **PATCH /move** separates "move to column" from "edit task content" — keeps frontend logic clean

### Frontend
- `AuthContext` holds the logged-in user and token; wraps the entire app
- `ProtectedRoute` / `PublicRoute` wrappers redirect unauthenticated/authenticated users appropriately
- `api.ts` is a single typed fetch wrapper — add a new endpoint in one place
- Drag-and-drop uses the browser's native HTML5 Drag and Drop API (no library needed)

---

## 🔒 Security Notes

> **For production deployment**, change the JWT key in `appsettings.json` to a long random secret and store it as an environment variable or secret — never commit real secrets to GitHub.

```json
"Jwt": {
  "Key": "replace-with-a-long-random-secret-in-production"
}
```

---

## 📹 Video Walkthrough

*Link to be added after recording.*

Walkthrough covers:
1. Codebase tour (backend models → controllers → frontend)
2. Running the app and creating an account
3. Creating projects and managing tasks on the Kanban board
4. Swagger UI demo of API endpoints
5. Database inspection
