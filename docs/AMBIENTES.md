# Gestion de ambientes

## Dev

Ambiente usado por el equipo para programar y probar cambios rapidamente.

- Sistema: equipo local, Codespaces o VM Linux.
- Comando de instalacion: `npm install`.
- Comando de ejecucion: `npm run dev`.
- Base de datos: `data/tasks.sqlite`.
- URL: `http://localhost:3000`.

## Test

Ambiente usado para verificar el sistema con pruebas automatizadas.

- Comando: `npm test`.
- Base de datos: SQLite en memoria.
- Objetivo: validar API, reglas de negocio y errores esperados.

## Produccion

Ambiente donde se publica la aplicacion para usuarios finales.

- Comando: `npm start`.
- Variables esperadas:
  - `NODE_ENV=production`
  - `PORT=3000`
  - `DB_FILE=data/tasks.sqlite`
- Puede desplegarse en una VM Linux, Render, Railway o servidor con Nginx como proxy reverso.

## Control de diferencias entre ambientes

- El codigo fuente es el mismo en todos los ambientes.
- Las diferencias se controlan con variables de ambiente.
- La base de datos de test no usa datos reales.
- Produccion solo debe desplegarse si las pruebas pasan.
