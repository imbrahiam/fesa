# Semana 5 · Primer incremento funcional

**Cierre:** viernes 18 de diciembre de 2026, 23:58. Entrega un solo integrante (Brahiam).

La funcionalidad central es **enviar una solicitud desde el teléfono y verla en Mis solicitudes**
(HU-06, HU-07 y HU-08): la pantalla escribe en `requests`, `request_items` y
`request_status_history`, y la lista lee de esas mismas tablas. Cubre Create y Read; la
cancelación del cliente (EN-06) añade Update.

| Entregable en Moodle                                  | Lo produce                      | Tareas                            | Listo   |
| ----------------------------------------------------- | ------------------------------- | --------------------------------- | ------- |
| 1. Primer incremento (APK o enlace al proyecto)       | Oliver, Enderson, Brahiam       | OL-04, EN-04, EN-05, BR-03, BR-04 | 14 dic  |
| 2. `Ficha_Primer_Incremento_Semana_5.docx`, firmada   | Brahiam (la llena su asistente) | BR-09                             | 17 dic  |
| 3. Bitácora (dentro de la ficha)                      | Todos, en cada PR               | EQ-04                             | cada PR |
| 4. Revisión por pares (dentro de la ficha)            | Luis                            | LU-10                             | 17 dic  |
| 5. Enlace al repositorio con los commits de la semana | Todos                           | —                                 | 18 dic  |

La ficha se llena con lo que ya está en el repositorio: nadie la edita a mano. Por eso cada uno
solo tiene que cerrar su tarea con un PR integrado y, en ese PR, llenar el bloque **Bitácora**.

## De dónde sale cada sección de la ficha

| Sección                               | Fuente                                                                     |
| ------------------------------------- | -------------------------------------------------------------------------- |
| 1. Datos del equipo                   | Ya conocidos (Semana 4).                                                   |
| 2. Funcionalidad central y su flujo   | Esta guía y el flujo probado en la app (BR-03, BR-04).                     |
| 3. Pantallas conectadas a la BD       | Inventario de `semana-4.md` §6, con el estado real de cada pantalla.       |
| 4. Validaciones en formularios        | `createRequestSchema` (EN-04) y los mensajes de `messages/es.json`.        |
| 5. Errores encontrados y soluciones   | Sección «Problemas» de la bitácora de cada PR e issues con etiqueta `bug`. |
| 6. Bitácora (mínimo 2 sesiones)       | Bloque **Bitácora** de los PR integrados entre el 9 y el 18 dic.           |
| 7. Revisión por pares                 | Issues con la etiqueta `revisión-pares` (LU-10).                           |
| 8. Evidencias                         | Capturas tomadas del APK con el servidor público (LU-05).                  |
| 9 y 10. Autoevaluación y verificación | Se marcan contra los criterios de las tarjetas.                            |
| Firmas                                | Primer nombre y primer apellido de cada integrante.                        |

## Terminado significa

- Desde el APK, `cliente@fesa.test` envía una solicitud con dos productos, recibe la referencia
  (`COT-2026-000N`) y la ve en Mis solicitudes con estado «Pendiente de revisión».
- La fila aparece en `requests` con sus `request_items` y una fila inicial en
  `request_status_history`.
- Una cantidad de 0 o un comentario de más de 500 caracteres muestran el error junto al campo y no
  guardan nada.
- Sin conexión o con el servidor caído, la app muestra un mensaje y no se cierra.
