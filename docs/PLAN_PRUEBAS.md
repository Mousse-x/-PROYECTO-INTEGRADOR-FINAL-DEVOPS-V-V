# Plan de pruebas

## Alcance

Se prueban las funciones principales de la aplicacion Task Manager:

- Crear tareas.
- Listar tareas.
- Editar tareas.
- Eliminar tareas.
- Validar estados permitidos.
- Validar errores de entrada.

## Tipos de pruebas

| Tipo | Objetivo |
| --- | --- |
| Funcionales | Confirmar que las funciones principales trabajan correctamente |
| Negativas | Confirmar que el sistema rechaza datos incorrectos |
| Borde | Confirmar comportamiento con limites de datos |

## Criterios de aceptacion

- Una tarea valida se crea y queda persistida.
- Una tarea puede cambiar entre pendiente, en progreso y completado.
- No se permite crear una tarea sin titulo.
- No se permite usar estados no definidos.
- Editar o eliminar una tarea inexistente responde con error controlado.
- Todas las pruebas automatizadas deben pasar antes del despliegue.

## Casos de prueba

| ID | Tipo | Caso | Resultado esperado |
| --- | --- | --- | --- |
| CP-01 | Funcional | Crear tarea con titulo valido | Respuesta 201 y tarea creada |
| CP-02 | Funcional | Listar tareas | Respuesta 200 con arreglo de tareas |
| CP-03 | Funcional | Editar tarea existente | Respuesta 200 con datos actualizados |
| CP-04 | Funcional | Eliminar tarea existente | Respuesta 204 |
| CP-05 | Negativo | Crear tarea sin titulo | Respuesta 400 |
| CP-06 | Negativo | Crear tarea con estado invalido | Respuesta 400 |
| CP-07 | Negativo | Editar tarea inexistente | Respuesta 404 |
| CP-08 | Borde | Crear titulo de 120 caracteres | Tarea aceptada |
| CP-09 | Borde | Crear titulo de mas de 120 caracteres | Respuesta 400 |

## Evidencia esperada

- Captura de `npm test`.
- Captura de la aplicacion funcionando en navegador.
- Captura de comandos de instalacion y ejecucion.
- Captura del pipeline CI en GitHub Actions si se usa repositorio remoto.
