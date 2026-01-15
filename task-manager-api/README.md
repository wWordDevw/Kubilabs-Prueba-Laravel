# Task Manager API

API REST para gestión de tareas y usuarios desarrollada con Laravel 12 y Docker.

## Requisitos

- Docker
- Docker Compose

## Instalación y Ejecución

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd task-manager-api
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Editar el archivo `.env` y configurar el token de API:

```env
API_TOKEN=tu-token-seguro-aqui
```

### 3. Levantar los contenedores Docker

```bash
docker-compose up -d --build
```

### 4. Instalar dependencias y configurar la aplicación

```bash
# Acceder al contenedor de la aplicación
docker-compose exec app bash

# Dentro del contenedor:
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed  # (Opcional) Para datos de prueba
```

### 5. Verificar que la API está funcionando

La API estará disponible en: `http://localhost:8000/api`

## Endpoints de la API

### Usuarios

| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| GET | `/api/users` | Listar todos los usuarios | No |
| GET | `/api/users/{id}/tasks` | Listar tareas de un usuario | No |

### Tareas

| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| POST | `/api/tasks` | Crear una nueva tarea | Sí |
| PUT | `/api/tasks/{id}` | Actualizar una tarea | Sí |
| DELETE | `/api/tasks/{id}` | Eliminar una tarea | Sí |

## Autenticación

Las rutas protegidas (POST, PUT, DELETE) requieren un token de API en el header `Authorization`:

```bash
Authorization: Bearer tu-token-api
```

El token debe coincidir con el valor de `API_TOKEN` en el archivo `.env`.

## Ejemplos de Uso

### Listar usuarios

```bash
curl http://localhost:8000/api/users
```

### Listar tareas de un usuario

```bash
curl http://localhost:8000/api/users/1/tasks
```

### Crear una tarea

```bash
curl -X POST http://localhost:8000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer tu-token-api" \
  -d '{
    "title": "Completar documentación",
    "description": "Escribir documentación del API",
    "status": "pending",
    "user_id": 1
  }'
```

### Actualizar una tarea

```bash
curl -X PUT http://localhost:8000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer tu-token-api" \
  -d '{
    "title": "Tarea actualizada",
    "status": "in_progress"
  }'
```

### Eliminar una tarea

```bash
curl -X DELETE http://localhost:8000/api/tasks/1 \
  -H "Authorization: Bearer tu-token-api"
```

## Validaciones

### Crear tarea (POST /api/tasks)

| Campo | Reglas |
|-------|--------|
| title | Obligatorio, mínimo 5 caracteres |
| description | Opcional, máximo 500 caracteres |
| status | Obligatorio, valores: `pending`, `in_progress`, `completed` |
| user_id | Obligatorio, debe existir en la tabla users |

### Actualizar tarea (PUT /api/tasks/{id})

| Campo | Reglas |
|-------|--------|
| title | Opcional, mínimo 5 caracteres |
| description | Opcional, máximo 500 caracteres |
| status | Opcional, valores: `pending`, `in_progress`, `completed` |

## Ejecutar Pruebas

```bash
# Dentro del contenedor
docker-compose exec app bash

# Ejecutar todas las pruebas
php artisan test

# O con PHPUnit directamente
./vendor/bin/phpunit
```

## Estructura del Proyecto

```
task-manager-api/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── TaskController.php
│   │   │   └── UserController.php
│   │   ├── Middleware/
│   │   │   └── ApiTokenMiddleware.php
│   │   └── Requests/
│   │       ├── StoreTaskRequest.php
│   │       └── UpdateTaskRequest.php
│   └── Models/
│       ├── Task.php
│       └── User.php
├── database/
│   ├── factories/
│   │   ├── TaskFactory.php
│   │   └── UserFactory.php
│   ├── migrations/
│   │   ├── 0001_01_01_000000_create_users_table.php
│   │   └── 0001_01_01_000001_create_tasks_table.php
│   └── seeders/
│       └── DatabaseSeeder.php
├── docker/
│   ├── nginx/
│   │   └── nginx.conf
│   └── php/
│       └── local.ini
├── routes/
│   └── api.php
├── tests/
│   └── Feature/
│       ├── TaskApiTest.php
│       └── UserApiTest.php
├── docker-compose.yml
├── Dockerfile
└── README.md
```

## Modelo de Datos

### Users
- `id` - Autoincremental
- `name` - String
- `email` - String, único
- `created_at` - Timestamp
- `updated_at` - Timestamp

### Tasks
- `id` - Autoincremental
- `title` - String
- `description` - Text (nullable)
- `status` - Enum: pending, in_progress, completed
- `user_id` - Foreign Key → Users
- `created_at` - Timestamp
- `updated_at` - Timestamp

## Relaciones Eloquent

- **User → Tasks**: Uno a muchos (`hasMany`)
- **Task → User**: Muchos a uno (`belongsTo`)

## Detener los Contenedores

```bash
docker-compose down
```

Para eliminar también los volúmenes (base de datos):

```bash
docker-compose down -v
```
