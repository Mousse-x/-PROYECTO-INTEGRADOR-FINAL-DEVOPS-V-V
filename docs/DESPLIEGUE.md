# Proceso de despliegue

## Despliegue manual estructurado

1. Clonar el repositorio en el servidor o VM Linux.
2. Instalar Node.js 20 o superior.
3. Ejecutar `npm install`.
4. Ejecutar `npm test`.
5. Configurar variables de ambiente:
   - `NODE_ENV=production`
   - `PORT=3000`
   - `DB_FILE=data/tasks.sqlite`
6. Ejecutar `npm start`.
7. Verificar `http://localhost:3000/api/health`.
8. Abrir la aplicacion web y crear una tarea de prueba.

## CD conceptual

El despliegue a produccion solo se realiza cuando:

- El codigo esta integrado en la rama principal.
- El pipeline CI finaliza correctamente.
- Las pruebas automatizadas pasan.
- Se valida manualmente que la app inicia sin errores.

## Posible mejora

Automatizar el despliegue con GitHub Actions hacia Render, Railway o una VM usando SSH.
