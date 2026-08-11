<div align="center">
  <h3>Documentation language</h3>
  <a href="./README.md"><img src="https://img.shields.io/badge/English-DEFAULT-6D5DFB?style=for-the-badge" alt="English — default and current language" /></a>
  <a href="./README.es.md"><img src="https://img.shields.io/badge/Espa%C3%B1ol-OPEN-0EA5A4?style=for-the-badge" alt="Open Spanish documentation" /></a>
</div>

<br />

<div align="center">
  <img src="./task-manager-frontend/public/favicon.svg" width="88" alt="Task Manager" />

  <h1>Task Manager</h1>

  <p><strong>Organize people, priorities, and progress in one visual board.</strong></p>
  <p>A full-stack experience for managing users and moving every task from idea to completion.</p>

  <p>
    <a href="#product">Product</a> ·
    <a href="#experience">Experience</a> ·
    <a href="#architecture">Architecture</a> ·
    <a href="#quick-start">Quick start</a> ·
    <a href="#api">API</a> ·
    <a href="#quality">Quality</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=061A23" alt="React 19" />
    <img src="https://img.shields.io/badge/Laravel-12-FF2D20?style=flat-square&logo=laravel&logoColor=white" alt="Laravel 12" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/MySQL-8-4479A1?style=flat-square&logo=mysql&logoColor=white" alt="MySQL 8" />
    <img src="https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker ready" />
  </p>
</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/images/dashboard-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="./docs/images/dashboard-light.png">
  <img src="./docs/images/dashboard-light.png" width="100%" alt="Task Manager dashboard with users and tasks organized by status">
</picture>

<a id="product"></a>

## A clear place to see what comes next

Task Manager brings user management and daily work together in a single view. Each person has a dedicated board, and tasks move through **Pending**, **In progress**, and **Completed**, making the current state of work easy to understand without navigating unnecessary menus.

| Visual order | Complete management | Adaptive experience |
|---|---|---|
| Kanban board with counts, statuses, and drag-and-drop movement. | User creation plus operations to create, edit, update, and delete tasks. | Light and dark themes, a bilingual interface, and layouts designed for desktop, tablet, and mobile. |

### Product essentials

- Dedicated workspaces for each user.
- Status changes through a selector or by dragging a card between columns.
- Validated forms with voice dictation for titles and descriptions.
- Confirmation before deletion and notifications for every result.
- Interface available in English and Spanish.
- REST API with token protection for task write operations.

<a id="experience"></a>

## Designed around everyday actions

<table>
  <tr>
    <td width="62%">
      <img src="./docs/images/create-task.png" alt="Task creation form with title, description, status, and voice dictation controls" />
    </td>
    <td width="38%">
      <img src="./docs/images/responsive-view.png" alt="Responsive Task Manager view on a narrow screen" />
    </td>
  </tr>
  <tr>
    <td align="center"><strong>Create without losing context</strong><br />A focused form, immediate validation, and voice input.</td>
    <td align="center"><strong>Work from any screen</strong><br />The board reorganizes its content around the available space.</td>
  </tr>
</table>

The main flow stays short: select a person, review their priorities, create or edit a task, and move it as work progresses. The interface responds immediately while the API persists state in MySQL.

<a id="architecture"></a>

## Architecture

```mermaid
flowchart LR
    U[User] --> F[React 19 + TypeScript]
    F -->|REST / JSON| N[Nginx]
    N --> A[Laravel 12 API]
    A --> D[(MySQL 8)]

    subgraph Docker containers
      F
      N
      A
      D
    end
```

| Layer | Implementation | Responsibility |
|---|---|---|
| Experience | React 19, TypeScript, Vite, CSS Modules | Interface, state, validation, and responsive design |
| Interaction | DnD Kit, Framer Motion, i18next | Drag and drop, transitions, and internationalization |
| Application | Laravel 12, PHP 8.2+ | Business rules, validation, and REST API |
| Persistence | MySQL 8 | Users and tasks |
| Delivery | Docker Compose, Nginx, Dockploy | Reproducible environments and deployment |

<a id="quick-start"></a>

## Quick start

Docker is the recommended way to run the complete system. The startup script prepares the database, installs backend dependencies, runs migrations, loads demonstration data, and starts the frontend.

### Linux and macOS

```bash
git clone https://github.com/wWordDevw/Kubilabs-Prueba-Laravel.git
cd Kubilabs-Prueba-Laravel
chmod +x start.sh
./start.sh dev
```

### Windows

```powershell
git clone https://github.com/wWordDevw/Kubilabs-Prueba-Laravel.git
cd Kubilabs-Prueba-Laravel
.\start.bat dev
```

Once the environment is ready:

| Service | Local address |
|---|---|
| Web application | [http://localhost:5173](http://localhost:5173) |
| API | [http://localhost:8080/api](http://localhost:8080/api) |
| MySQL | `localhost:3307` |

### Environment commands

| Action | Linux / macOS | Windows |
|---|---|---|
| Start development | `./start.sh dev` | `.\start.bat dev` |
| Start local production | `./start.sh prod` | `.\start.bat prod` |
| View logs | `./start.sh logs` | `.\start.bat logs` |
| Rebuild | `./start.sh build` | `.\start.bat build` |
| Stop | `./start.sh stop` | `.\start.bat stop` |

<details>
<summary><strong>Environment variables</strong></summary>

Start from `.env.example` and replace its values before deployment. Production credentials and tokens must never be committed to the repository.

| Variable | Purpose |
|---|---|
| `DB_DATABASE` | Database name |
| `DB_USERNAME` | MySQL user |
| `DB_PASSWORD` | MySQL user password |
| `DB_ROOT_PASSWORD` | MySQL administrative password |
| `VITE_API_URL` | Public API URL consumed by the frontend |
| `API_TOKEN` | Token validated by the backend |
| `VITE_API_TOKEN` | The same token, embedded in the frontend for protected operations |
| `DOMAIN_NAME` | Domain used in production |

</details>

<a id="api"></a>

## REST API

Every response uses JSON. User read and creation routes are public; writing tasks requires `Authorization: Bearer <token>`.

| Method | Route | Purpose | Token |
|---|---|---|:---:|
| `GET` | `/api/users` | List users | No |
| `POST` | `/api/users` | Create a user | No |
| `GET` | `/api/users/{id}/tasks` | Retrieve a user's tasks | No |
| `POST` | `/api/tasks` | Create a task | Yes |
| `PUT` | `/api/tasks/{id}` | Edit a task or change its status | Yes |
| `DELETE` | `/api/tasks/{id}` | Delete a task | Yes |

Example of a protected operation:

```bash
curl -X POST http://localhost:8080/api/tasks \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_API_TOKEN' \
  -d '{
    "title": "Prepare product demo",
    "description": "Validate the product's primary user journey",
    "status": "pending",
    "user_id": 1
  }'
```

<a id="quality"></a>

## Quality and testing

The backend includes unit and integration tests for models, validation, task CRUD operations, user-specific queries, and token protection.

```bash
# API
docker exec task-manager-api php artisan test

# Frontend
cd task-manager-frontend
npm ci
npm run lint
npm run build
```

### Repository structure

```text
.
├── task-manager-api/          # Laravel, business rules, and tests
├── task-manager-frontend/     # React, TypeScript, and visual experience
├── docs/images/               # Real product views used in this README
├── docker-compose.yml         # Shared services
├── docker-compose.dev.yml     # Development with hot reload
├── docker-compose.prod.yml    # Production and resource limits
├── docker-compose.production.yml
├── dockploy.config.yml
├── start.sh
└── start.bat
```

## Deployment

The repository includes configurations for Docker Compose on a VPS and for Dockploy. In production, define new credentials, point `VITE_API_URL` to the public domain, and run:

```bash
cp .env.prod.example .env
# Complete the production variables before continuing.
./start.sh deploy
```

The database does not expose its port in production, and Nginx is the API entry point. TLS certificates can be managed by the platform proxy or through the optional Traefik configuration in `docker-compose.prod.yml`.

---

<div align="center">
  <p><strong>Built by <a href="https://wordev.lat/">WordDev</a></strong></p>
  <p>Digital products from Colombia for anywhere in the world. ❤️</p>
  <p><a href="https://github.com/wWordDevw">GitHub</a> · <a href="https://wordev.lat/">Website</a></p>
</div>
