# Zentra

Finanzas personales y planificación semanal en una app Android: presupuesto base cero, tope de gasto diario, deudas, metas y captura de pagos bancarios.

Todo funciona dentro del teléfono: sin servidor, sin cuenta y sin permiso de internet. Los datos se guardan en SQLite y se respaldan en un archivo que tú eliges.

En desarrollo. Todavía no está listo para uso diario.

## La app (`ZentraFrontend`)

React, TypeScript y Tailwind CSS, empaquetados con Capacitor, y Kotlin para el almacenamiento y la lectura de avisos bancarios. Requiere Node 24 o posterior.

```bash
npm install
npm run dev    # en el navegador, con datos de prueba en localStorage
npm test
```

Para el APK hace falta el SDK de Android:

```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```

La organización del código de datos está en [src/shared/api/README.md](ZentraFrontend/src/shared/api/README.md).

## El servidor (`ZentraBackend`)

API en ASP.NET Core y PostgreSQL de la primera versión. **La app ya no la usa**; se conserva por si más adelante se sincronizan varios dispositivos. Sus pruebas necesitan Docker:

```bash
dotnet test
```

## Licencia

[MIT](ZentraBackend/LICENSE)
