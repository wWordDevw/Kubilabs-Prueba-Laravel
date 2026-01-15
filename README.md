# Task Manager - Full Stack Application

Sistema de gestion de Tareas y Usuarios con Laravel (Backend) y React 19 (Frontend).

## Estructura del Proyecto

```
task-manager/
├── task-manager-api/         # Backend Laravel
├── task-manager-frontend/    # Frontend React 19 + TypeScript
├── docker-compose.yml        # Configuracion base
├── docker-compose.dev.yml    # Override para desarrollo
├── docker-compose.prod.yml   # Override para produccion
├── dockploy.config.yml       # Configuracion Dockploy
├── .env.example              # Variables de entorno ejemplo
├── .env.dev                  # Variables desarrollo
├── .env.prod.example         # Variables produccion ejemplo
├── start.bat                 # Script inicio (Windows)
├── start.sh                  # Script inicio (Linux/Mac)
└── README.md
```

## Requisitos

- Docker Desktop (local) o Docker Engine (VPS)

---

## Desarrollo Local

### Windows

```powershell
cd "C:\Users\andrw\Downloads\Open To Work\Workana\To do Kubilabs"
start.bat dev
```

### Linux/Mac

```bash
cd /ruta/al/proyecto
chmod +x start.sh
./start.sh dev
```

### URLs de Desarrollo

| Servicio | URL |
|----------|-----|
| **Frontend** | http://localhost:5173 |
| **Backend API** | http://localhost:8080/api |
| **MySQL** | localhost:3307 |

---

## Produccion (VPS/Dockploy)

### Opcion 1: Usando Dockploy

1. **Conecta tu VPS a Dockploy**
2. **Configura las variables de entorno en el dashboard:**
   ```
   DOMAIN_NAME=taskmanager.tudominio.com
   DB_DATABASE=task_manager
   DB_USERNAME=laravel
   DB_PASSWORD=TU_PASSWORD_SEGURO
   DB_ROOT_PASSWORD=TU_ROOT_PASSWORD_SEGURO
   VITE_API_URL=https://taskmanager.tudominio.com/api
   VITE_API_TOKEN=TU_TOKEN_SEGURO
   ```
3. **Apunta al repositorio** y usa los archivos:
   - `docker-compose.yml`
   - `docker-compose.prod.yml`

### Opcion 2: Despliegue Manual en VPS

1. **Clona el repositorio en tu VPS:**
   ```bash
   git clone https://tu-repo.git /opt/task-manager
   cd /opt/task-manager
   ```

2. **Configura las variables de entorno:**
   ```bash
   cp .env.prod.example .env
   nano .env  # Edita con tus valores
   ```

3. **Ejecuta el despliegue:**
   ```bash
   chmod +x start.sh
   ./start.sh deploy
   ```

### URLs de Produccion

| Servicio | URL |
|----------|-----|
| **Frontend** | http://TU_IP:3000 o https://tudominio.com |
| **Backend API** | http://TU_IP:80/api o https://tudominio.com/api |

---

## Comandos Disponibles

| Comando | Windows | Linux/Mac | Descripcion |
|---------|---------|-----------|-------------|
| Desarrollo | `start.bat dev` | `./start.sh dev` | Inicia con hot reload |
| Produccion local | `start.bat prod` | `./start.sh prod` | Inicia en modo prod |
| Detener | `start.bat stop` | `./start.sh stop` | Detiene servicios |
| Reconstruir dev | `start.bat build` | `./start.sh build` | Rebuild dev |
| Reconstruir prod | `start.bat build prod` | `./start.sh build prod` | Rebuild prod |
| Ver logs dev | `start.bat logs` | `./start.sh logs` | Logs desarrollo |
| Ver logs prod | `start.bat logs prod` | `./start.sh logs prod` | Logs produccion |
| Deploy VPS | `start.bat deploy` | `./start.sh deploy` | Despliega en servidor |

---

## Configuracion de Entornos

### Desarrollo (.env.dev)

```env
DB_DATABASE=task_manager
DB_USERNAME=laravel
DB_PASSWORD=secret
DB_ROOT_PASSWORD=secret
VITE_API_URL=http://localhost:8080/api
VITE_API_TOKEN=dev-token-12345
```

### Produccion (.env)

```env
DOMAIN_NAME=taskmanager.tudominio.com
DB_DATABASE=task_manager
DB_USERNAME=laravel
DB_PASSWORD=CONTRASEÑA_FUERTE_AQUI
DB_ROOT_PASSWORD=CONTRASEÑA_ROOT_FUERTE_AQUI
VITE_API_URL=https://taskmanager.tudominio.com/api
VITE_API_TOKEN=TOKEN_SEGURO_AQUI
```

---

## Diferencias Dev vs Prod

| Caracteristica | Desarrollo | Produccion |
|----------------|------------|------------|
| **MySQL expuesto** | Si (3307) | No |
| **Hot reload** | Si | No |
| **Volumenes codigo** | Si | No |
| **Debug mode** | Si | No |
| **Cache Laravel** | No | Si |
| **Optimizaciones** | No | Si |

---

## Endpoints de la API

| Metodo | Endpoint | Descripcion | Auth |
|--------|----------|-------------|------|
| GET | `/api/users` | Listar usuarios | No |
| GET | `/api/users/{id}/tasks` | Tareas de un usuario | No |
| POST | `/api/tasks` | Crear tarea | Si |
| PUT | `/api/tasks/{id}` | Actualizar tarea | Si |
| DELETE | `/api/tasks/{id}` | Eliminar tarea | Si |

### Autenticacion

Las rutas POST, PUT y DELETE requieren el header:
```
Authorization: Bearer TU_API_TOKEN
```

---

## Configuracion SSL (Produccion)

### Opcion A: Reverse Proxy externo (Nginx/Traefik)

Si usas Dockploy o tienes un reverse proxy:
- Configura SSL en el proxy
- Apunta al puerto 80 del contenedor nginx
- Apunta al puerto 3000 del contenedor frontend

### Opcion B: Traefik integrado

Descomenta la seccion de Traefik en `docker-compose.prod.yml` y configura:
```env
ACME_EMAIL=tu@email.com
```

---

## Comandos Utiles

```bash
# Ver logs en tiempo real
docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f

# Ejecutar comandos artisan
docker compose exec api php artisan migrate:fresh --seed
docker compose exec api php artisan tinker

# Reiniciar un servicio especifico
docker compose restart api

# Eliminar todo y empezar de cero
docker compose down -v
./start.sh dev
```

---

## Solucion de Problemas

### Puerto en uso
Si ves "port is already allocated":
- Cambia el puerto en `docker-compose.dev.yml` o `docker-compose.prod.yml`
- O detén el servicio que usa ese puerto

### Error de composer/vendor
```bash
docker compose exec api composer install
```

### Reiniciar base de datos
```bash
docker compose down -v
./start.sh dev
```

### Problemas de permisos en VPS
```bash
sudo chown -R $USER:$USER /opt/task-manager
chmod +x start.sh
```

---

## Ejecutar Pruebas (PHPUnit)

```bash
# Ejecutar todas las pruebas
docker exec task-manager-api php artisan test

# O usando PHPUnit directamente
docker exec task-manager-api ./vendor/bin/phpunit
```

### Pruebas Implementadas

| Test | Descripcion |
|------|-------------|
| `test_user_can_create_task_successfully` | Usuario puede crear tarea correctamente |
| `test_cannot_create_task_with_invalid_data` | No se puede crear tarea con datos invalidos |
| `test_task_can_be_deleted_successfully` | Tarea puede ser eliminada correctamente |
| `test_requests_without_token_are_rejected` | Solicitudes sin token son rechazadas |
| `test_requests_with_invalid_token_are_rejected` | Solicitudes con token invalido son rechazadas |
| `test_task_can_be_updated_successfully` | Tarea puede ser actualizada correctamente |

---

## Tecnologias

### Backend
- PHP 8.3
- Laravel
- MySQL 8.0
- Nginx

### Frontend
- React 19
- TypeScript (Strict Mode)
- Vite
- CSS Modules
- Framer Motion
- i18next
