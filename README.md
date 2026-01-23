# ft_transcendence

Monorepo for the 42 **ft_transcendence** project. This repository contains the skeleton architecture for a Multiplayer Isometric RPG with social features.

## Project Structure

- **backend/**: NestJS application handling the game logic, persistent data (PostgreSQL), and real-time communication (Socket.io).
- **frontend/**: React application (Vite + TypeScript) set up for Three.js rendering.
- **shared/**: Shared TypeScript types and interfaces to be used by both frontend and backend.
- **docker-compose.yml**: Orchestrates the development environment (DB, Backend, Frontend).

## Prerequisites

- Docker
- Docker Compose

## Getting Started

1.  **Build and run the containers:**

    ```bash
    docker-compose up --build
    ```

2.  **Access the applications:**

    -   **Frontend**: [http://localhost:5173](http://localhost:5173) (Vite dev server with HMR)
    -   **Backend API**: [http://localhost:3000](http://localhost:3000)
    -   **Database**: PostgreSQL is running on port `5432`

## Development

The project is configured for hot-reloading. Changes in `backend/src` or `frontend/src` will automatically trigger updates in the running containers.

### Shared Types

Place any interface or type definition used by both the client and server in the `shared/` directory.

### Environment Variables

Configuration is handled via `docker-compose.yml`. You can create a `.env` file at the root to override default values if necessary (see `docker-compose.yml` for variable names).
