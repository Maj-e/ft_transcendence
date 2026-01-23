# Shared Resources

This directory is intended for code shared between the **frontend** and **backend**.

## Usage

1.  Define interfaces, types, or constants here (e.g., `types.ts`).
2.  Import them in your frontend or backend code using relative paths.

### Example

**shared/types.ts**:

```typescript
export interface PlayerProfile {
    id: string;
    username: string;
}
```

**backend/src/some.service.ts**:

```typescript
import { PlayerProfile } from '../../../shared/types';
```

**frontend/src/App.tsx**:

```typescript
import { PlayerProfile } from '../../shared/types';
```

*Note: In a production monorepo setup, this might be handled via workspace packages or path aliases, but for this structure, relative imports are the simplest approach.*
