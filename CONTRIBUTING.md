# Contributing Guide

Welcome to the **ft_transcendence** project! This document outlines the workflow and standards we use to collaborate effectively.

## 🌳 Git Workflow

We follow a simplified **Gitflow** strategy.

### Branches

*   **`main`**: Production-ready code. Do not push directly to this branch.
*   **`develop`**: The integration branch for the next release. All Feature Requests (PRs) merge into here.
*   **`feature/<name>`**: For new features. Examples: `feature/game-engine`, `feature/chat-ui`.
*   **`fix/<name>`**: For bug fixes. Examples: `fix/websocket-connection`, `fix/login-page`.

### Workflow Steps

1.  **Checkout `develop`** and pull the latest changes:
    ```bash
    git checkout develop
    git pull origin develop
    ```
2.  **Create a new branch** for your task:
    ```bash
    git checkout -b feature/my-cool-feature
    ```
3.  **Work** on your feature.
4.  **Commit** your changes (see guidelines below).
5.  **Push** your branch:
    ```bash
    git push origin feature/my-cool-feature
    ```
6.  Open a **Pull Request (PR)** targeting the `develop` branch.

---

## 📝 Commit Messages

We use **Conventional Commits** to keep our history clean and meaningful.

**Format**: `<type>(<scope>): <subject>`

### Types
*   **feat**: A new feature
*   **fix**: A bug fix
*   **docs**: Documentation only changes
*   **style**: Changes that do not affect the meaning of the code (white-space, formatting, etc)
*   **refactor**: A code change that neither fixes a bug nor adds a feature
*   **chore**: Changes to the build process or auxiliary tools and libraries (e.g., Docker, config)

### Examples
*   `feat(game): add socket.io gateway structure`
*   `fix(frontend): resolve three.js camera angle issue`
*   `chore(docker): update postgres version`
*   `docs: update CONTRIBUTING.md`

---

## 🔀 Pull Requests

*   **Title**: Use the conventional commit format.
*   **Description**:
    *   What does this PR do?
    *   How can it be tested?
    *   Any specific screenshots (for UI changes)?
*   **Review**: Request at least one code review from a teammate before merging.
*   **CI/CD**: Ensure the build passes locally (`docker-compose up --build`) before requesting a review.

## 🧹 Code Quality

*   **Linting**: The project uses ESLint and Prettier. Run `npm run lint` and `npm run format` (in backend/frontend folders) before pushing.
*   **Types**: Avoid `any` in TypeScript whenever possible. Use the `shared/` folder for types used across frontend and backend.
