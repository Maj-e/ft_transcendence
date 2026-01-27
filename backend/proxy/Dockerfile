FROM nginx:alpine

# Crear carpeta para certificados dentro del contenedor
RUN mkdir -p /etc/ssl

# Generar certificado auto-firmado para desarrollo
RUN set -eux; \
    for i in 1 2 3; do \
        apk update && apk add --no-cache openssl && break; \
        echo "Retrying apk..."; \
        sleep 2; \
    done; \
    openssl req -x509 -nodes -days 365 \
        -subj "/CN=localhost" \
        -newkey rsa:2048 \
        -keyout /etc/ssl/privkey.pem \
        -out /etc/ssl/fullchain.pem

# Copiar configuración Nginx
COPY nginx.conf /etc/nginx/nginx.conf

# Exponer puertos ≥1024 (rootless)
EXPOSE 8081 8443

CMD ["nginx", "-g", "daemon off;"]
