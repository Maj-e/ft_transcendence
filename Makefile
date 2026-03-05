COMPOSE_FILE=docker-compose.yml

# SERVICE=<nombre> para targets que operan sobre un servicio concreto
SERVICE ?=

.PHONY: all up restart health rebuild down clean fclean install-local logs seed-test-users

# ── Primera vez o tras cambiar Dockerfile / package.json ─────────────────────
all:
	docker compose -f $(COMPOSE_FILE) up --build -d
	@$(MAKE) install-local

up: all

# ── Uso habitual: aplica cambios de .env o docker-compose.yml sin rebuild ────
# Servicios con tsx watch (gateway, health, monitor) y Vite (frontend) NO
# necesitan ni esto — sus watchers recogen los cambios automáticamente.
# Servicios con ts-node sin watch (auth, users, player, chat, friends…) SÍ
# necesitan este restart para que el proceso relean los ficheros .ts.
restart:
	@echo "🔄 Reiniciando contenedores (sin rebuild)..."
	docker compose -f $(COMPOSE_FILE) up -d --no-build
	@echo "✅ Hecho. Usa 'make logs SERVICE=<nombre>' para ver el arranque."

# ── Rebuild + restart de UN solo servicio ────────────────────────────────────
# Uso: make rebuild SERVICE=auth
# Necesario cuando cambias package.json o el Dockerfile de ese servicio.
rebuild:
	@if [ -z "$(SERVICE)" ]; then \
		echo "❌ Indica el servicio: make rebuild SERVICE=auth"; exit 1; \
	fi
	docker compose -f $(COMPOSE_FILE) up --build -d $(SERVICE)

# ── Ver logs de un servicio ───────────────────────────────────────────────────
# Uso: make logs SERVICE=auth
logs:
	@if [ -z "$(SERVICE)" ]; then \
		docker compose -f $(COMPOSE_FILE) logs --tail=50 -f; \
	else \
		docker compose -f $(COMPOSE_FILE) logs --tail=50 -f $(SERVICE); \
	fi

health:
	curl -k https://localhost:8443/api/health

# ── Instalar dependencias locales para VS Code IntelliSense ──────────────────
install-local:
	@echo "📦 Instalando dependencias locales para VS Code..."
	@cd frontend && npm install --silent 2>/dev/null || npm install
	@cd backend/gateway && npm install --silent 2>/dev/null || npm install
	@cd backend/game-service && npm install --silent 2>/dev/null || npm install
	@echo "✅ Dependencias locales instaladas"

# ── Parar contenedores (sin borrar imágenes ni volúmenes) ────────────────────
down:
	docker compose -f $(COMPOSE_FILE) down

clean: down

fclean:
	# Detener y eliminar contenedores si existen
	@if [ -n "$$(docker ps -aq)" ]; then \
		docker stop $$(docker ps -aq); \
		docker rm -f $$(docker ps -aq); \
	fi

	# Eliminar imágenes si existen
	@if [ -n "$$(docker images -q)" ]; then \
		docker rmi -f $$(docker images -q); \
	fi

	# Eliminar volúmenes si existen
	@if [ -n "$$(docker volume ls -q)" ]; then \
		docker volume rm $$(docker volume ls -q); \
	fi

	# Limpiar sistema (opcional)
	docker system prune -a --volumes -f
	docker builder prune -a -f

	# Asegurar que el proyecto se baja
	docker compose -f $(COMPOSE_FILE) down --rmi all --volumes --remove-orphans

	# Estado final
	docker system df

	# Borrar node_modules locales
	rm -rf backend/node_modules
	rm -rf frontend/node_modules

	# Borrar dist locales
	rm -rf backend/dist
	rm -rf frontend/dist

	# Borrar package-lock.json locales
	rm -f backend/package-lock.json
	rm -f frontend/package-lock.json

seed-test-users:
	@bash scripts/seed-test-users.sh

