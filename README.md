# Task Manager - DevOps + V&V

Aplicacion web sencilla para gestionar tareas de equipos de trabajo. Permite crear, editar, eliminar y cambiar el estado de tareas.

## Tecnologias

- Node.js
- Express
- SQLite
- HTML, CSS y JavaScript
- Jest + Supertest para pruebas automatizadas

## Requisitos

- Node.js 20 o superior
- npm

## Instalacion

```bash
npm install
```

## Ejecutar en desarrollo

```bash
npm run dev
```

Luego abrir:

```text
http://localhost:3000
```

## Ejecutar pruebas

```bash
npm test
```

## Variables de ambiente

| Variable | Descripcion | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto del servidor web | `3000` |
| `DB_FILE` | Ruta del archivo SQLite | `data/tasks.sqlite` |
| `NODE_ENV` | Ambiente de ejecucion | `development` |

## Funcionalidades

- Crear tareas con titulo, descripcion y estado.
- Editar tareas existentes.
- Eliminar tareas.
- Gestionar estados: pendiente, en progreso y completado.
- Persistencia en SQLite.

## API

| Metodo | Ruta | Descripcion |
| --- | --- | --- |
| `GET` | `/api/tasks` | Lista todas las tareas |
| `POST` | `/api/tasks` | Crea una tarea |
| `PUT` | `/api/tasks/:id` | Actualiza una tarea |
| `DELETE` | `/api/tasks/:id` | Elimina una tarea |
