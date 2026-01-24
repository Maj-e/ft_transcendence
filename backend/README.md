# Backend - NestJS

This directory contains the server-side logic for the application.

## Tech Stack

-   **Framework**: [NestJS](https://nestjs.com/)
-   **Language**: TypeScript
-   **Database ORM**: TypeORM
-   **Real-time**: Socket.io

## Key Directories

-   `src/app.module.ts`: Root module of the application.
-   `src/game/`: Module dedicated to handling game logic and WebSocket connections.
    -   `game.gateway.ts`: Boilerplate for the Socket.io gateway. Implement your event listeners (`@SubscribeMessage`) here.
-   `src/main.ts`: Entry point of the application.

## Running locally (without Docker)

If you need to run the backend outside of Docker (e.g., for specific debugging tools):

```bash
npm install
npm run start:dev
```

*Note: You will need a running PostgreSQL instance accessible to the application.*
