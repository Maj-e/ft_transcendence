# Frontend - React + Vite

This directory contains the client-side logic and 3D rendering.

## Tech Stack

-   **Build Tool**: [Vite](https://vitejs.dev/)
-   **UI Library**: [React](https://react.dev/)
-   **Language**: TypeScript
-   **3D Library**: [Three.js](https://threejs.org/) via [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber).

## Key Directories

-   `src/components/`: React components.
    -   `GameScene.tsx`: Placeholder component for the main game view. Use this as the entry point for your Three.js canvas.
-   `src/App.tsx`: Main application component.
-   `src/main.ts`: Entry point.

## Configuration

-   `vite.config.ts`: Configured to expose the server on `host: true` to make it accessible from outside the Docker container.
-   `package.json`: Contains dependencies including `three`, `@react-three/fiber`, and `@react-three/drei`.

## Running locally (without Docker)

```bash
npm install
npm run dev
```
