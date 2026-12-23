# Datos de la app

Todo vive en el teléfono; no hay servidor. `http.ts` conserva la forma de una API REST para las pantallas,
pero cada llamada la resuelve el motor de `src/local`:

- `local/router.ts`: direcciones y qué función responde a cada una. Las direcciones que usan las pantallas están en `paths.ts`.
- `local/budget.ts`, `money.ts`, `planner.ts`: reglas de negocio.
- `local/db.ts`: datos en memoria. Cada operación se escribe completa en el disco antes de hacerse visible, o no cambia nada.
- `local/storage.ts`: SQLite en Android; `localStorage` en el navegador, solo para desarrollo.
