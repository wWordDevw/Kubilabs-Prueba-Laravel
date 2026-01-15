#!/bin/bash

# Task Manager - Startup Script
# ==============================
# Supports: dev | prod | stop | build | deploy | clean
# ==============================

set -e

echo "=========================================="
echo "  Task Manager - Full Stack Application"
echo "=========================================="
echo ""

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Compose file configurations
DEV_COMPOSE="docker compose -f docker-compose.yml -f docker-compose.dev.yml"
PROD_COMPOSE="docker compose -f docker-compose.yml -f docker-compose.prod.yml"

if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}Error: Docker no esta corriendo. Inicia Docker primero.${NC}"
    exit 1
fi

check_env_file() {
    local env_file=$1
    if [ ! -f "$env_file" ]; then
        echo -e "${YELLOW}Advertencia: $env_file no existe.${NC}"
        echo -e "${YELLOW}Copiando desde .env.example...${NC}"
        if [ -f ".env.example" ]; then
            cp .env.example "$env_file"
        fi
    fi
}

start_dev() {
    echo -e "${GREEN}=== INICIANDO ENTORNO DE DESARROLLO ===${NC}"
    echo ""

    # Check environment file
    check_env_file ".env"

    echo -e "${GREEN}[1/5] Iniciando contenedores base (DB, API, Nginx)...${NC}"
    $DEV_COMPOSE up -d --remove-orphans db nginx api

    echo ""
    echo -e "${YELLOW}[2/5] Esperando que la base de datos este lista...${NC}"
    sleep 15

    echo -e "${GREEN}[3/5] Instalando dependencias de Laravel...${NC}"
    $DEV_COMPOSE exec api composer install --no-interaction

    echo -e "${GREEN}[4/5] Configurando Laravel (key, migrations, seeders)...${NC}"
    $DEV_COMPOSE exec api php artisan key:generate --force || true
    $DEV_COMPOSE exec api php artisan migrate --force
    $DEV_COMPOSE exec api php artisan db:seed --force || true

    echo -e "${GREEN}[5/5] Iniciando frontend en modo desarrollo...${NC}"
    $DEV_COMPOSE up -d --remove-orphans frontend

    echo ""
    echo "=========================================="
    echo -e "${GREEN}  ENTORNO DE DESARROLLO LISTO${NC}"
    echo "=========================================="
    echo ""
    echo "  Frontend (Dev):  http://localhost:5173"
    echo "  Backend API:     http://localhost:8080/api"
    echo "  MySQL:           localhost:3307"
    echo ""
    echo "  Para detener: ./start.sh stop"
    echo "=========================================="
}

start_prod() {
    echo -e "${GREEN}=== INICIANDO ENTORNO DE PRODUCCION ===${NC}"
    echo ""

    # Check environment file
    if [ ! -f ".env" ]; then
        echo -e "${RED}Error: .env no existe. Copia .env.prod.example a .env${NC}"
        exit 1
    fi

    echo -e "${GREEN}[1/5] Construyendo e iniciando contenedores...${NC}"
    $PROD_COMPOSE up -d --remove-orphans db nginx api

    echo ""
    echo -e "${YELLOW}[2/5] Esperando que la base de datos este lista...${NC}"
    sleep 15

    echo -e "${GREEN}[3/5] Instalando dependencias de Laravel (produccion)...${NC}"
    $PROD_COMPOSE exec api composer install --no-interaction --optimize-autoloader --no-dev

    echo -e "${GREEN}[4/5] Configurando Laravel...${NC}"
    $PROD_COMPOSE exec api php artisan key:generate --force || true
    $PROD_COMPOSE exec api php artisan migrate --force
    $PROD_COMPOSE exec api php artisan config:cache
    $PROD_COMPOSE exec api php artisan route:cache
    $PROD_COMPOSE exec api php artisan view:cache

    echo -e "${GREEN}[5/5] Construyendo e iniciando frontend...${NC}"
    $PROD_COMPOSE up -d --build --remove-orphans frontend

    # Limpiar imagenes dangling despues del build
    echo -e "${YELLOW}Limpiando imagenes temporales del build...${NC}"
    docker image prune -f > /dev/null 2>&1 || true

    echo ""
    echo "=========================================="
    echo -e "${GREEN}  ENTORNO DE PRODUCCION LISTO${NC}"
    echo "=========================================="
    echo ""
    echo "  Frontend:    http://localhost:3000"
    echo "  Backend API: http://localhost:80/api"
    echo ""
    echo "  Para detener: ./start.sh stop"
    echo "=========================================="
}

stop_all() {
    echo -e "${YELLOW}Deteniendo todos los servicios...${NC}"
    # Intenta con los archivos separados
    $DEV_COMPOSE down --remove-orphans 2>/dev/null || true
    $PROD_COMPOSE down --remove-orphans 2>/dev/null || true
    # Intenta con el compose por defecto
    docker compose down --remove-orphans 2>/dev/null || true
    # Intenta desde la carpeta del backend
    (cd task-manager-api 2>/dev/null && docker compose down --remove-orphans 2>/dev/null) || true
    # Detiene contenedores por nombre (task-manager-*)
    docker stop task-manager-frontend task-manager-frontend-dev task-manager-api task-manager-nginx task-manager-db 2>/dev/null || true
    docker rm task-manager-frontend task-manager-frontend-dev task-manager-api task-manager-nginx task-manager-db 2>/dev/null || true
    # Detiene contenedores por nombre (laravel_*)
    docker stop laravel_app laravel_nginx laravel_db 2>/dev/null || true
    docker rm laravel_app laravel_nginx laravel_db 2>/dev/null || true
    # Limpiar imagenes dangling
    echo -e "${YELLOW}Limpiando imagenes huerfanas...${NC}"
    docker image prune -f > /dev/null 2>&1 || true
    echo -e "${GREEN}Servicios detenidos.${NC}"
}

build_dev() {
    echo -e "${YELLOW}Reconstruyendo contenedores (dev)...${NC}"
    $DEV_COMPOSE build --no-cache --pull
    # Limpiar imagenes dangling despues del build
    echo -e "${YELLOW}Limpiando imagenes temporales del build...${NC}"
    docker image prune -f
    echo -e "${GREEN}Contenedores reconstruidos.${NC}"
}

build_prod() {
    echo -e "${YELLOW}Reconstruyendo contenedores (prod)...${NC}"
    $PROD_COMPOSE build --no-cache --pull
    # Limpiar imagenes dangling despues del build
    echo -e "${YELLOW}Limpiando imagenes temporales del build...${NC}"
    docker image prune -f
    echo -e "${GREEN}Contenedores reconstruidos.${NC}"
}

logs_dev() {
    $DEV_COMPOSE logs -f
}

logs_prod() {
    $PROD_COMPOSE logs -f
}

clean_all() {
    echo -e "${YELLOW}=== LIMPIANDO RECURSOS DE DOCKER ===${NC}"
    echo ""

    echo -e "${YELLOW}Deteniendo contenedores...${NC}"
    stop_all 2>/dev/null || true

    echo ""
    echo -e "${YELLOW}Eliminando imagenes dangling (sin tag)...${NC}"
    docker image prune -f

    echo ""
    echo -e "${YELLOW}Eliminando imagenes del proyecto...${NC}"
    docker images --filter "reference=*task-manager*" -q | xargs -r docker rmi -f 2>/dev/null || true
    docker images --filter "reference=*laravel*" -q | xargs -r docker rmi -f 2>/dev/null || true
    docker images --filter "reference=*to-do-kubilabs*" -q | xargs -r docker rmi -f 2>/dev/null || true

    echo ""
    echo -e "${YELLOW}Eliminando volumenes no utilizados...${NC}"
    docker volume prune -f

    echo ""
    echo -e "${YELLOW}Eliminando networks huerfanas...${NC}"
    docker network prune -f

    echo ""
    echo -e "${GREEN}=== LIMPIEZA COMPLETADA ===${NC}"
    echo ""
    echo "Para una limpieza mas profunda ejecuta:"
    echo "  docker system prune -a --volumes"
    echo ""
}

# Deploy function for VPS/Dockploy
deploy() {
    echo -e "${GREEN}=== DESPLEGANDO EN SERVIDOR ===${NC}"
    echo ""

    if [ ! -f ".env" ]; then
        echo -e "${RED}Error: .env no existe.${NC}"
        echo "Crea el archivo .env con las variables de produccion."
        exit 1
    fi

    echo -e "${YELLOW}Pulling latest images...${NC}"
    $PROD_COMPOSE pull

    echo -e "${YELLOW}Building containers...${NC}"
    $PROD_COMPOSE build --pull

    echo -e "${YELLOW}Starting services...${NC}"
    $PROD_COMPOSE up -d --remove-orphans

    echo -e "${YELLOW}Waiting for database...${NC}"
    sleep 15

    echo -e "${YELLOW}Running migrations...${NC}"
    $PROD_COMPOSE exec -T api php artisan migrate --force

    echo -e "${YELLOW}Clearing caches...${NC}"
    $PROD_COMPOSE exec -T api php artisan config:cache
    $PROD_COMPOSE exec -T api php artisan route:cache
    $PROD_COMPOSE exec -T api php artisan view:cache

    # Limpiar imagenes dangling despues del deploy
    echo -e "${YELLOW}Limpiando imagenes temporales...${NC}"
    docker image prune -f > /dev/null 2>&1 || true

    echo ""
    echo -e "${GREEN}=== DESPLIEGUE COMPLETADO ===${NC}"
}

case "$1" in
    dev)
        start_dev
        ;;
    prod)
        start_prod
        ;;
    stop)
        stop_all
        ;;
    build)
        if [ "$2" == "prod" ]; then
            build_prod
        else
            build_dev
        fi
        ;;
    logs)
        if [ "$2" == "prod" ]; then
            logs_prod
        else
            logs_dev
        fi
        ;;
    deploy)
        deploy
        ;;
    clean)
        clean_all
        ;;
    *)
        echo "Uso: $0 {dev|prod|stop|build|logs|deploy|clean}"
        echo ""
        echo "Comandos disponibles:"
        echo "  dev          - Inicia entorno de desarrollo (hot reload)"
        echo "  prod         - Inicia entorno de produccion local"
        echo "  stop         - Detiene todos los servicios"
        echo "  build        - Reconstruye contenedores de desarrollo"
        echo "  build prod   - Reconstruye contenedores de produccion"
        echo "  logs         - Ver logs de desarrollo"
        echo "  logs prod    - Ver logs de produccion"
        echo "  deploy       - Despliega en servidor (VPS/Dockploy)"
        echo "  clean        - Limpia imagenes, volumenes y networks huerfanas"
        echo ""
        exit 1
        ;;
esac
