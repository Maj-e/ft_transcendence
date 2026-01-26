Cambios clave:

Registro de servicios y URLs base: registry.ts
Proxy HTTP para reenviar requests: proxy.route.ts
Enrutado en gateway: main.ts:12-33

Cómo funciona ahora:

/api/health sigue siendo local del gateway (no microservicio).
Todo lo que empiece con:
/api/users → http://users:3000
/api/auth → http://auth:3000
/api/chat → http://chat:3000
/api/game → http://game:3000
/api/dashboard → http://dashboard:3000
/api/notification → http://notification:3000
/api/monitor → http://monitor:3000

Puedes sobreescribir con variables de entorno:
USERS_SERVICE_URL, AUTH_SERVICE_URL, CHAT_SERVICE_URL, GAME_SERVICE_URL, DASHBOARD_SERVICE_URL, NOTIFICATION_SERVICE_URL, MONITOR_SERVICE_URL.

Nota corta: si chat usa WebSockets, habrá que manejar upgrade en gateway o enrutar WS directamente en Nginx.