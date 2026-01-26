FROM nginx:alpine

# Crear carpeta para certificados dentro del contenedor
RUN mkdir -p /etc/ssl

# Generar certificado auto-firmado para desarrollo
RUN apk add --no-cache openssl \
    && openssl req -x509 -nodes -days 365 \
        -subj "/CN=localhost" \
        -newkey rsa:2048 \
        -keyout /etc/ssl/privkey.pem \
        -out /etc/ssl/fullchain.pem

# Copiar configuración Nginx
COPY nginx.conf /etc/nginx/nginx.conf

# Exponer puertos ≥1024 (rootless)
EXPOSE 8081 8443

CMD ["nginx", "-g", "daemon off;"]
