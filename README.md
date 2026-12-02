# Tracker Académico — SOA / REST (v2.0)

Arquitectura orientada a servicios: un servicio REST en Node + dos consumidores
(front web con Web Components, y la app Flutter que reutiliza el mismo motor).

## Estructura
- `servicio/`  → API REST (Node + Express) y motor de prioridad
- `web/`       → front con Web Components (Custom Elements + Shadow DOM)

## Correr
    cd servicio
    npm install
    npm start
Luego abrir http://localhost:3000

## Pruebas (15 automatizadas)
    cd servicio
    npm test

## Endpoints
- GET    /api/tareas
- GET    /api/tareas/priorizadas
- GET    /api/tareas/:id
- POST   /api/tareas
- PUT    /api/tareas/:id      (edición completa)
- PATCH  /api/tareas/:id      (parcial, p.ej. marcar completada)
- DELETE /api/tareas/:id

## Funciones del front (v3.0)
- Alta de tareas con validación
- Marcar completada / pendiente
- Editar tarea
- Filtro: todas / pendientes / completadas
- Resumen de contadores (pendientes, hechas, total)
- Color por prioridad (Alta/Media/Baja) + barra de puntaje

## Novedades v3.0
- Diseño propio (Space Grotesk + Inter) con modo claro/oscuro
- Materias con color, filtro por materia y sugerencias
- Fecha de entrega con calendario (los días se calculan solos)
- Subtareas / checklist por tarea
- Gráfica de carga por materia y barra de avance del periodo
- Recordatorios de tareas que vencen pronto (con aviso del navegador)
- Búsqueda y ordenamiento
- Accesibilidad: foco visible, roles ARIA, contraste AA, teclado
