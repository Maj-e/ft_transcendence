# Development Workflow & Architecture Guide

Welcome to the team! This guide explains **where** you should write code based on the feature you are implementing.

## 🗺️ The Map (Where am I?)

The project is a **Monorepo** divided into 3 main zones:

1.  **`backend/`** (The Brain) 🧠
    *   **Tech**: NestJS, TypeORM (PostgreSQL), Socket.io.
    *   **Responsibility**: API, Database, Game State validation, Authentication.
    *   **Key Path**: `backend/src/`.

2.  **`frontend/`** (The Face) 💅
    *   **Tech**: React, Vite, Three.js (@react-three/fiber).
    *   **Responsibility**: UI, Game Rendering, User Inputs.
    *   **Key Path**: `frontend/src/`.

3.  **`shared/`** (The Bridge) 🌉
    *   **Tech**: Pure TypeScript interfaces/types.
    *   **Responsibility**: Ensure the Frontend and Backend speak the same language.
    *   **Rule**: NEVER put logic here, only type definitions (interfaces, enums).

---

## 👩‍💻 Which Dev are you?

### I am a Fullstack Web Dev 🌐
*You are building features like: Authentication, Chat, User Profiles, Match History.*

1.  **Database**: Start by defining your Entity in `backend/src/<module>/entities/`.
2.  **API**: Create your Controller & Service in `backend/src/<module>/`.
3.  **Contract**: If your API returns a specific object, define its interface in `shared/types.ts`.
4.  **UI**: Go to `frontend/src/components/` (or `pages/`) and build your React component using the shared type.

### I am a Game Dev 🎮
*You are building: The RPG movement, Camera controls, Physics, Interaction with world.*

1.  **The Scene (Client)**: Your playground is `frontend/src/components/GameScene.tsx`.
    *   This is where the Three.js Canvas lives.
2.  **The Logic (Server)**: Your referee is `backend/src/game/game.gateway.ts`.
    *   This is where you receive inputs and broadcast game state (Player movement, World updates).
3.  **Sync**:
    *   Define `PlayerMove`, `GameState`, `WorldState` interfaces in `shared/types.ts`.
    *   Import them in your Gateway (Backend) and your Scene (Frontend) to ensure type safety.

---

## 🔄 The Golden Rule: `shared/`

Whenever you pass data between Backend and Frontend (via API REST or Socket):

1.  **STOP**. Don't type `any`.
2.  Create an interface in **`shared/types.ts`**.
3.  Import it in **Backend** to type the output.
4.  Import it in **Frontend** to type the input.

*Example:*
```typescript
// shared/types.ts
export interface ChatMessage {
    author: string;
    content: string;
    timestamp: number;
}
```

---

## 🚀 Daily Routine

1.  **Start the stack**: `docker-compose up --build`
2.  **Frontend**: Edit files in `frontend/src`. Save. Browser updates automatically (HMR).
3.  **Backend**: Edit files in `backend/src`. Save. Server restarts automatically inside Docker.

Happy coding!
