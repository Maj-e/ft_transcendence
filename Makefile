COMPOSE_FILE=docker-compose.yml

.PHONY: all fclean clean install-local seed-test-users

all:
	docker compose -f $(COMPOSE_FILE) up --build -d
	@$(MAKE) install-local

# Instalar dependencias locales para VS Code IntelliSense
install-local:
	@echo "📦 Instalando dependencias locales para VS Code..."
	@cd frontend && npm install --silent 2>/dev/null || npm install
	@cd backend/gateway && npm install --silent 2>/dev/null || npm install
	@cd backend/game-service && npm install --silent 2>/dev/null || npm install
	@echo "✅ Dependencias locales instaladas"

restart: clean
	docker compose -f $(COMPOSE_FILE) up -d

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

clean:
	docker compose -f $(COMPOSE_FILE) down

seed-test-users:
	@bash scripts/seed-test-users.sh

