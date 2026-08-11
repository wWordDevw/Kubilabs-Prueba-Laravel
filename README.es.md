<div align="center">
  <h3>Idioma de la documentación</h3>
  <a href="./README.md"><img src="https://img.shields.io/badge/English-DEFAULT-6D5DFB?style=for-the-badge" alt="Abrir la documentación predeterminada en inglés" /></a>
  <a href="./README.es.md"><img src="https://img.shields.io/badge/Espa%C3%B1ol-ACTUAL-0EA5A4?style=for-the-badge" alt="Español — idioma actual" /></a>
</div>

<br />

<div align="center">
  <img src="./task-manager-frontend/public/favicon.svg" width="88" alt="Task Manager" />

  <h1>Task Manager</h1>

  <p><strong>Organiza personas, prioridades y avances en un tablero visual.</strong></p>
  <p>Una experiencia full stack para administrar usuarios y acompañar cada tarea desde la idea hasta su finalización.</p>

  <p>
    <a href="#producto">Producto</a> ·
    <a href="#experiencia">Experiencia</a> ·
    <a href="#arquitectura">Arquitectura</a> ·
    <a href="#inicio-rapido">Inicio rápido</a> ·
    <a href="#api">API</a> ·
    <a href="#calidad">Calidad</a>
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
  <img src="./docs/images/dashboard-light.png" width="100%" alt="Tablero principal de Task Manager con usuarios y tareas organizadas por estado">
</picture>

<a id="producto"></a>

## Un espacio claro para saber qué sigue

Task Manager reúne la gestión de usuarios y el trabajo diario en una sola vista. Cada persona cuenta con su propio tablero y las tareas se distribuyen entre **Pendiente**, **En progreso** y **Completada**, de modo que el estado del trabajo se entiende sin recorrer menús innecesarios.

| Orden visual | Gestión completa | Experiencia adaptable |
|---|---|---|
| Tablero Kanban con conteos, estados y movimiento mediante *drag and drop*. | Creación de usuarios y operaciones para crear, editar, actualizar y eliminar tareas. | Temas claro y oscuro, interfaz bilingüe y diseño preparado para escritorio, tableta y móvil. |

### Lo esencial del producto

- Espacios de trabajo separados por usuario.
- Cambio de estado desde el selector o arrastrando una tarjeta entre columnas.
- Formularios con validación y dictado por voz para título y descripción.
- Confirmaciones antes de eliminar y notificaciones para cada resultado.
- Interfaz disponible en español e inglés.
- API REST con protección por token para las operaciones de escritura sobre tareas.

<a id="experiencia"></a>

## Diseñado alrededor de acciones cotidianas

<table>
  <tr>
    <td width="62%">
      <img src="./docs/images/create-task.png" alt="Formulario para crear una tarea con campos de título, descripción, estado y dictado por voz" />
    </td>
    <td width="38%">
      <img src="./docs/images/responsive-view.png" alt="Vista adaptable de Task Manager en una pantalla estrecha" />
    </td>
  </tr>
  <tr>
    <td align="center"><strong>Crear sin perder el contexto</strong><br />Formulario enfocado, validación inmediata y entrada por voz.</td>
    <td align="center"><strong>Trabajar desde cualquier pantalla</strong><br />El tablero reorganiza su contenido según el espacio disponible.</td>
  </tr>
</table>

El flujo principal se mantiene corto: selecciona una persona, consulta sus prioridades, crea o edita una tarea y muévela cuando el trabajo avance. La interfaz responde de inmediato mientras la API conserva el estado en MySQL.

<a id="arquitectura"></a>

## Arquitectura

```mermaid
flowchart LR
    U[Usuario] --> F[React 19 + TypeScript]
    F -->|REST / JSON| N[Nginx]
    N --> A[Laravel 12 API]
    A --> D[(MySQL 8)]

    subgraph Contenedores Docker
      F
      N
      A
      D
    end
```

| Capa | Implementación | Responsabilidad |
|---|---|---|
| Experiencia | React 19, TypeScript, Vite, CSS Modules | Interfaz, estados, validaciones y diseño adaptable |
| Interacción | DnD Kit, Framer Motion, i18next | Arrastrar y soltar, transiciones e internacionalización |
| Aplicación | Laravel 12, PHP 8.2+ | Reglas de negocio, validación y API REST |
| Persistencia | MySQL 8 | Usuarios y tareas |
| Entrega | Docker Compose, Nginx, Dockploy | Entornos reproducibles y despliegue |

<a id="inicio-rapido"></a>

## Inicio rápido

La forma recomendada de ejecutar todo el sistema es con Docker. El script prepara la base de datos, instala las dependencias del backend, ejecuta migraciones, carga datos de demostración e inicia el frontend.

### Linux y macOS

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

Una vez iniciado:

| Servicio | Dirección local |
|---|---|
| Aplicación web | [http://localhost:5173](http://localhost:5173) |
| API | [http://localhost:8080/api](http://localhost:8080/api) |
| MySQL | `localhost:3307` |

### Comandos del entorno

| Acción | Linux / macOS | Windows |
|---|---|---|
| Iniciar desarrollo | `./start.sh dev` | `.\start.bat dev` |
| Iniciar producción local | `./start.sh prod` | `.\start.bat prod` |
| Ver registros | `./start.sh logs` | `.\start.bat logs` |
| Reconstruir | `./start.sh build` | `.\start.bat build` |
| Detener | `./start.sh stop` | `.\start.bat stop` |

<details>
<summary><strong>Variables de entorno</strong></summary>

Parte de `.env.example` y reemplaza los valores antes de desplegar. Las credenciales y los tokens de producción nunca deben quedar versionados.

| Variable | Uso |
|---|---|
| `DB_DATABASE` | Nombre de la base de datos |
| `DB_USERNAME` | Usuario de MySQL |
| `DB_PASSWORD` | Contraseña del usuario de MySQL |
| `DB_ROOT_PASSWORD` | Contraseña administrativa de MySQL |
| `VITE_API_URL` | URL pública de la API consumida por el frontend |
| `API_TOKEN` | Token que valida el backend |
| `VITE_API_TOKEN` | El mismo token, incorporado al frontend para las operaciones protegidas |
| `DOMAIN_NAME` | Dominio utilizado en producción |

</details>

<a id="api"></a>

## API REST

Todas las respuestas usan JSON. Las rutas de lectura y creación de usuarios son públicas; la escritura de tareas requiere `Authorization: Bearer <token>`.

| Método | Ruta | Propósito | Token |
|---|---|---|:---:|
| `GET` | `/api/users` | Listar usuarios | No |
| `POST` | `/api/users` | Crear un usuario | No |
| `GET` | `/api/users/{id}/tasks` | Consultar tareas de un usuario | No |
| `POST` | `/api/tasks` | Crear una tarea | Sí |
| `PUT` | `/api/tasks/{id}` | Editar una tarea o cambiar su estado | Sí |
| `DELETE` | `/api/tasks/{id}` | Eliminar una tarea | Sí |

Ejemplo de una operación protegida:

```bash
curl -X POST http://localhost:8080/api/tasks \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer TU_API_TOKEN' \
  -d '{
    "title": "Preparar demostración",
    "description": "Validar el recorrido principal del producto",
    "status": "pending",
    "user_id": 1
  }'
```

<a id="calidad"></a>

## Calidad y pruebas

El backend incluye pruebas unitarias y de integración para los modelos, la validación, el CRUD de tareas, la consulta por usuario y la protección mediante token.

```bash
# API
docker exec task-manager-api php artisan test

# Frontend
cd task-manager-frontend
npm ci
npm run lint
npm run build
```

### Estructura del repositorio

```text
.
├── task-manager-api/          # Laravel, reglas de negocio y pruebas
├── task-manager-frontend/     # React, TypeScript y experiencia visual
├── docs/images/               # Capturas reales utilizadas en este README
├── docker-compose.yml         # Servicios compartidos
├── docker-compose.dev.yml     # Desarrollo con recarga en caliente
├── docker-compose.prod.yml    # Producción y límites de recursos
├── docker-compose.production.yml
├── dockploy.config.yml
├── start.sh
└── start.bat
```

## Despliegue

El repositorio incluye configuraciones para un VPS con Docker Compose y para Dockploy. En producción, define credenciales nuevas, configura `VITE_API_URL` con el dominio público y ejecuta:

```bash
cp .env.prod.example .env
# Completa las variables de producción antes de continuar.
./start.sh deploy
```

La base de datos no expone su puerto en producción y Nginx actúa como entrada para la API. El certificado TLS puede administrarse desde el proxy de la plataforma o con la configuración opcional de Traefik incluida en `docker-compose.prod.yml`.

---

<div align="center">
  <p><strong>Construido por <a href="https://wordev.lat/">WordDev</a></strong></p>
  <p>Productos digitales desde Colombia para cualquier lugar. ❤️</p>
  <p><a href="https://github.com/wWordDevw">GitHub</a> · <a href="https://wordev.lat/">Sitio web</a></p>
</div>
