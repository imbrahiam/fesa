# Tablero en GitHub Projects (Oliver, tarea OL-01)

El tablero reemplaza a Trello. Los elementos son **issues** del repositorio, así cada PR los cierra
con `Closes #<número>` y el tablero se mueve solo.

## 1. Crear el proyecto

Brahiam crea el proyecto en su cuenta (Projects → New project → plantilla **Board**), lo nombra
"FESA Digital", lo enlaza al repositorio `fesa` y agrega a Oliver (`Oliver-UAPA`) con permiso
**Admin**. Desde ahí Oliver hace todo lo demás.

## 2. Campos

| Campo      | Tipo      | Valores                                                                                                               |
| ---------- | --------- | --------------------------------------------------------------------------------------------------------------------- |
| Status     | Selección | Backlog · Sprint actual · En curso · En revisión · Terminado                                                          |
| Iteración  | Iteration | Semanas 3-4 (1–15 dic), Sprint 1 (16–29 dic), Sprint 2 (30 dic–12 ene), Sprint 3 (13–26 ene), Sprint 4 (27 ene–9 feb) |
| Prioridad  | Selección | Debe · Debería · Podría                                                                                               |
| Estimación | Número    | Puntos (1, 2, 3, 5, 8)                                                                                                |
| Vence      | Fecha     | Para las tareas con fecha fija                                                                                        |

En **Workflows** del proyecto: activar "Item closed → Terminado" y "Pull request merged → Terminado".

## 3. Etiquetas del repositorio (Issues → Labels)

`historia`, `entrega académica`, `preparación`, `gestión`, `análisis`, `documentación`, `calidad`,
`entrega`, `frontend`, `backend`, `base de datos`, y una por historia (`HU-01` … `HU-15`).

## 4. Cargar los elementos

1. **Historias:** un issue por fila de [`../backlog.md`](../backlog.md). Título `HU-06 · Enviar una
   solicitud de cotización o pedido`; descripción: la historia y sus criterios de aceptación;
   etiqueta `historia`; Prioridad, Estimación e Iteración según la tabla.
2. **Tareas:** un issue por bloque `###` de [`../tareas.md`](../tareas.md), con su asignado, etiquetas,
   iteración, estimación y fecha. En la descripción, una línea "Historia: #<número del issue HU>"
   para enlazarlas. Las tareas EQ-01 y EQ-02 se crean una vez por integrante.
3. Agregar todo al proyecto. Las de "Semanas 3-4" van en **Sprint actual**; el resto en **Backlog**.

Con la CLI también se puede (`gh issue create --title ... --label ... --assignee ...` y
`gh project item-add`), pero la interfaz web basta.

## 5. Vistas

- **Tablero:** columnas por Status, agrupado por Iteración.
- **Por integrante:** tabla agrupada por Assignees, ordenada por Vence.
- **Calendario:** vista Roadmap por Iteración.

## 6. Para la ficha

Captura de la vista Tablero y de la lista de historias, como evidencia del "backlog ajustado".
