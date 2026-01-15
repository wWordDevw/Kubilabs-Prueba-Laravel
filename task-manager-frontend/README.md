# Task Manager Frontend

Frontend para el sistema de gestión de Tareas y Usuarios, construido con React 19 y TypeScript.

## Tecnologías

- **React 19** - Biblioteca de UI
- **TypeScript** - Tipado estático
- **Vite** - Build tool y dev server
- **CSS Modules** - Estilos con alcance local
- **Docker** - Containerización

## Requisitos Previos

- Node.js 22+ (para desarrollo local)
- Docker y Docker Compose (para contenedores)

## Configuración

1. Copia el archivo de variables de entorno:

```bash
cp .env.example .env
```

2. Configura las variables en `.env`:

```env
VITE_API_URL=http://localhost:8000/api
VITE_API_TOKEN=tu_token_api
```

## Ejecución

### Desarrollo Local (sin Docker)

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

### Desarrollo con Docker

```bash
# Iniciar contenedor de desarrollo
docker-compose --profile dev up --build

# O usando docker compose (versión moderna)
docker compose --profile dev up --build
```

La aplicación estará disponible en `http://localhost:5173`

### Producción con Docker

```bash
# Construir y ejecutar en producción
docker-compose --profile prod up --build -d

# O usando docker compose (versión moderna)
docker compose --profile prod up --build -d
```

La aplicación estará disponible en `http://localhost:80`

## Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Inicia servidor de desarrollo |
| `npm run build` | Compila para producción |
| `npm run preview` | Previsualiza build de producción |
| `npm run lint` | Ejecuta linter |

## Estructura del Proyecto

```
task-manager-frontend/
├── src/
│   ├── components/     # Componentes React
│   ├── services/       # Servicios de API
│   ├── styles/         # Estilos globales
│   ├── types/          # Definiciones TypeScript
│   ├── App.tsx         # Componente principal
│   └── main.tsx        # Punto de entrada
├── nginx/              # Configuración Nginx
├── Dockerfile          # Dockerfile producción
├── Dockerfile.dev      # Dockerfile desarrollo
├── docker-compose.yml  # Orquestación Docker
└── package.json
```

## Características

- Lista de usuarios con selección interactiva
- Vista de tareas organizadas por estado (Kanban)
- Creación, edición y eliminación de tareas
- Cambio rápido de estado de tareas
- Validación de formularios
- Diseño responsive
- Colores corporativos (#df1374 y #ffffff)

## API Endpoints Consumidos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/users` | Obtiene todos los usuarios |
| GET | `/api/users/{id}/tasks` | Obtiene tareas de un usuario |
| POST | `/api/tasks` | Crea una nueva tarea |
| PUT | `/api/tasks/{id}` | Actualiza una tarea |
| DELETE | `/api/tasks/{id}` | Elimina una tarea |

## Notas de Seguridad

Las solicitudes POST, PUT y DELETE requieren un token de autenticación en el header `Authorization`. Este token se configura en la variable de entorno `VITE_API_TOKEN`.
