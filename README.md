# Zentra

Finanzas personales y planificación semanal en una sola app: presupuesto base cero, tope de gasto diario, deudas, metas y captura de pagos bancarios, sincronizados en vivo entre dispositivos.

- **Backend:** ASP.NET Core (.NET 10), EF Core, PostgreSQL y SignalR.
- **Frontend:** React, TypeScript, Vite y Tailwind CSS.

En desarrollo. Todavía no está listo para producción.

## Requisitos

- .NET SDK 10 y `dotnet-ef`
- Node 24 o posterior
- PostgreSQL 17
- Docker, solo para las pruebas

## Ejecutar en local

Los secretos no están en el repositorio. Configúralos una vez, desde `ZentraBackend`:

```bash
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=zentra_db;Username=<usuario>;Password=<clave>" --project WebApi
dotnet user-secrets set "JwtSettings:SecretKey" "<al menos 32 caracteres aleatorios>" --project WebApi
```

Crea el esquema e inicia la API en `http://localhost:5100`:

```bash
dotnet ef database update --project Infrastructure --startup-project WebApi
dotnet run --project WebApi
```

Inicia el frontend, desde `ZentraFrontend`, tras copiar `.env.example` a `.env`:

```bash
npm install
npm run dev
```

## Pruebas

Con Docker en ejecución, desde `ZentraBackend`:

```bash
dotnet test
```

Levantan un PostgreSQL temporal; no tocan tu base local.

## Licencia

[MIT](ZentraBackend/LICENSE)
