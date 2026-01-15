@echo off
setlocal enabledelayedexpansion

echo ==========================================
echo   Task Manager - Full Stack Application
echo ==========================================
echo.

:: Compose file configurations
set DEV_COMPOSE=docker compose -f docker-compose.yml -f docker-compose.dev.yml
set PROD_COMPOSE=docker compose -f docker-compose.yml -f docker-compose.prod.yml

if "%1"=="" goto usage
if "%1"=="dev" goto dev
if "%1"=="prod" goto prod
if "%1"=="stop" goto stop
if "%1"=="build" goto build
if "%1"=="logs" goto logs
if "%1"=="deploy" goto deploy
if "%1"=="clean" goto clean
goto usage

:dev
echo === INICIANDO ENTORNO DE DESARROLLO ===
echo.

:: Check .env file
if not exist ".env" (
    echo Advertencia: .env no existe. Copiando desde .env.example...
    if exist ".env.example" copy .env.example .env
)

echo [1/5] Iniciando contenedores base (DB, API, Nginx)...
%DEV_COMPOSE% up -d --remove-orphans db nginx api
if errorlevel 1 goto error

echo.
echo [2/5] Esperando que la base de datos este lista...
timeout /t 15 /nobreak > nul

echo.
echo [3/5] Instalando dependencias de Laravel...
%DEV_COMPOSE% exec api composer install --no-interaction
if errorlevel 1 goto error

echo.
echo [4/5] Configurando Laravel (key, migrations, seeders)...
%DEV_COMPOSE% exec api php artisan key:generate --force
%DEV_COMPOSE% exec api php artisan migrate --force
%DEV_COMPOSE% exec api php artisan db:seed --force

echo.
echo [5/5] Iniciando frontend en modo desarrollo...
%DEV_COMPOSE% up -d --remove-orphans frontend
if errorlevel 1 goto error

echo.
echo ==========================================
echo   ENTORNO DE DESARROLLO LISTO
echo ==========================================
echo.
echo   Frontend (Dev):  http://localhost:5173
echo   Backend API:     http://localhost:8080/api
echo   MySQL:           localhost:3307
echo.
echo   Para detener: start.bat stop
echo ==========================================
goto end

:prod
echo === INICIANDO ENTORNO DE PRODUCCION ===
echo.

if not exist ".env" (
    echo Error: .env no existe. Copia .env.prod.example a .env
    goto end
)

echo [1/5] Construyendo e iniciando contenedores...
%PROD_COMPOSE% up -d --remove-orphans db nginx api
if errorlevel 1 goto error

echo.
echo [2/5] Esperando que la base de datos este lista...
timeout /t 15 /nobreak > nul

echo.
echo [3/5] Instalando dependencias de Laravel (produccion)...
%PROD_COMPOSE% exec api composer install --no-interaction --optimize-autoloader --no-dev
if errorlevel 1 goto error

echo.
echo [4/5] Configurando Laravel...
%PROD_COMPOSE% exec api php artisan key:generate --force
%PROD_COMPOSE% exec api php artisan migrate --force
%PROD_COMPOSE% exec api php artisan config:cache
%PROD_COMPOSE% exec api php artisan route:cache
%PROD_COMPOSE% exec api php artisan view:cache

echo.
echo [5/5] Construyendo e iniciando frontend...
%PROD_COMPOSE% up -d --build --remove-orphans frontend
if errorlevel 1 goto error

:: Limpiar imagenes dangling despues del build
echo.
echo Limpiando imagenes temporales del build...
docker image prune -f >nul 2>&1

echo.
echo ==========================================
echo   ENTORNO DE PRODUCCION LISTO
echo ==========================================
echo.
echo   Frontend:    http://localhost:3000
echo   Backend API: http://localhost:80/api
echo.
echo   Para detener: start.bat stop
echo ==========================================
goto end

:build
if "%2"=="prod" (
    echo Reconstruyendo contenedores (prod)...
    %PROD_COMPOSE% build --no-cache --pull
) else (
    echo Reconstruyendo contenedores (dev)...
    %DEV_COMPOSE% build --no-cache --pull
)
:: Limpiar imagenes dangling despues del build
echo Limpiando imagenes temporales del build...
docker image prune -f
goto end

:logs
if "%2"=="prod" (
    %PROD_COMPOSE% logs -f
) else (
    %DEV_COMPOSE% logs -f
)
goto end

:stop
echo Deteniendo todos los servicios...
:: Intenta con los archivos separados (con --remove-orphans y -v para volumes anonimos)
%DEV_COMPOSE% down --remove-orphans 2>nul
%PROD_COMPOSE% down --remove-orphans 2>nul
:: Intenta con el compose por defecto
docker compose down --remove-orphans 2>nul
:: Intenta desde la carpeta del backend
cd task-manager-api 2>nul && docker compose down --remove-orphans 2>nul && cd ..
:: Detiene contenedores por nombre (task-manager-*)
docker stop task-manager-frontend task-manager-frontend-dev task-manager-api task-manager-nginx task-manager-db 2>nul
docker rm task-manager-frontend task-manager-frontend-dev task-manager-api task-manager-nginx task-manager-db 2>nul
:: Detiene contenedores por nombre (laravel_*)
docker stop laravel_app laravel_nginx laravel_db 2>nul
docker rm laravel_app laravel_nginx laravel_db 2>nul
:: Limpiar imagenes dangling
echo Limpiando imagenes huerfanas...
docker image prune -f >nul 2>&1
echo Servicios detenidos.
goto end

:clean
echo === LIMPIANDO RECURSOS DE DOCKER ===
echo.
echo Deteniendo contenedores...
call :stop_silent

echo.
echo Eliminando imagenes dangling (sin tag)...
docker image prune -f

echo.
echo Eliminando imagenes del proyecto...
docker images --filter "reference=*task-manager*" -q > tmpimages.txt 2>nul
for /f %%i in (tmpimages.txt) do docker rmi -f %%i 2>nul
del tmpimages.txt 2>nul

docker images --filter "reference=*laravel*" -q > tmpimages.txt 2>nul
for /f %%i in (tmpimages.txt) do docker rmi -f %%i 2>nul
del tmpimages.txt 2>nul

echo.
echo Eliminando volumenes no utilizados...
docker volume prune -f

echo.
echo Eliminando networks huerfanas...
docker network prune -f

echo.
echo === LIMPIEZA COMPLETADA ===
echo.
echo Para una limpieza mas profunda ejecuta:
echo   docker system prune -a --volumes
echo.
goto end

:stop_silent
%DEV_COMPOSE% down --remove-orphans 2>nul
%PROD_COMPOSE% down --remove-orphans 2>nul
docker compose down --remove-orphans 2>nul
cd task-manager-api 2>nul && docker compose down --remove-orphans 2>nul && cd ..
docker stop task-manager-frontend task-manager-frontend-dev task-manager-api task-manager-nginx task-manager-db 2>nul
docker rm task-manager-frontend task-manager-frontend-dev task-manager-api task-manager-nginx task-manager-db 2>nul
docker stop laravel_app laravel_nginx laravel_db 2>nul
docker rm laravel_app laravel_nginx laravel_db 2>nul
goto :eof

:deploy
echo === DESPLEGANDO EN SERVIDOR ===
echo.

if not exist ".env" (
    echo Error: .env no existe.
    echo Crea el archivo .env con las variables de produccion.
    goto end
)

echo Pulling latest images...
%PROD_COMPOSE% pull

echo Building containers...
%PROD_COMPOSE% build --pull

echo Starting services...
%PROD_COMPOSE% up -d --remove-orphans

echo Waiting for database...
timeout /t 15 /nobreak > nul

echo Running migrations...
%PROD_COMPOSE% exec -T api php artisan migrate --force

echo Clearing caches...
%PROD_COMPOSE% exec -T api php artisan config:cache
%PROD_COMPOSE% exec -T api php artisan route:cache
%PROD_COMPOSE% exec -T api php artisan view:cache

:: Limpiar imagenes dangling despues del deploy
echo Limpiando imagenes temporales...
docker image prune -f >nul 2>&1

echo.
echo === DESPLIEGUE COMPLETADO ===
goto end

:usage
echo.
echo Uso: start.bat [comando]
echo.
echo Comandos disponibles:
echo   dev          - Inicia entorno de desarrollo (hot reload)
echo   prod         - Inicia entorno de produccion local
echo   stop         - Detiene todos los servicios
echo   build        - Reconstruye contenedores de desarrollo
echo   build prod   - Reconstruye contenedores de produccion
echo   logs         - Ver logs de desarrollo
echo   logs prod    - Ver logs de produccion
echo   deploy       - Despliega en servidor (VPS/Dockploy)
echo   clean        - Limpia imagenes, volumenes y networks huerfanas
echo.
goto end

:error
echo.
echo ERROR: Hubo un problema al ejecutar el comando.
echo Verifica que Docker Desktop este corriendo.
exit /b 1

:end
endlocal
