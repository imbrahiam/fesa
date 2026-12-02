# Backlog de historias de usuario

Versión ajustada después de la clínica técnica de la Semana 3. Es la que se usa desde la Semana 4
para diseñar la base de datos y construir la aplicación. Cada historia es un _issue_ del tablero de
GitHub Projects con la etiqueta `historia`; sus tareas técnicas están en [`tareas.md`](tareas.md).

**Prioridad (MoSCoW):** Debe · Debería · Podría. **Puntos:** esfuerzo relativo (1, 2, 3, 5, 8).
**Canal:** dónde la usa la persona: app móvil (clientes) o panel web (ventas y administración).

## Cambios respecto a la Semana 2

| Cambio                                                                                                  | Motivo                                                                                       |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Las historias del cliente se hacen en la **app móvil**; ventas y administración siguen en el panel web. | El curso pide una aplicación móvil; el personal trabaja mejor con tablas en pantalla grande. |
| Nueva **HU-10**: aviso en el teléfono cuando cambia el estado (RF-12).                                  | Es lo que justifica tener la app: el cliente se entera sin llamar a FESA.                    |
| HU-02 (registro desde la app) baja a "Debería".                                                         | Los primeros clientes los crea FESA; el registro propio puede esperar al Sprint 3.           |
| Reportes (HU-15) queda como "Podría", en el último sprint.                                              | Proteger el flujo central (solicitar → atender → seguir) dentro de las 8 semanas.            |

## Historias

| ID    | Historia                                                                                                                                   | RF    | Canal | Prioridad | Puntos | Sprint  |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----- | ----- | --------- | ------ | ------- |
| HU-01 | Como **cliente**, quiero iniciar sesión con mi correo y contraseña, para ver y enviar mis solicitudes.                                     | RF-01 | App   | Debe      | 3      | Base ✅ |
| HU-02 | Como **cliente**, quiero crear mi cuenta desde la app, para empezar a solicitar sin llamar a FESA.                                         | RF-01 | App   | Debería   | 2      | 3       |
| HU-03 | Como **administrador**, quiero asignar el rol de cada usuario, para controlar a qué módulos accede.                                        | RF-01 | Web   | Debe      | 3      | 3       |
| HU-04 | Como **cliente**, quiero buscar productos por nombre o código y filtrar por categoría, para encontrar lo que necesito rápido.              | RF-02 | App   | Debe      | 3      | Base ✅ |
| HU-05 | Como **cliente**, quiero ver el detalle de un producto (foto, descripción, disponibilidad, precio de referencia), para decidir.            | RF-03 | App   | Debe      | 2      | 1       |
| HU-06 | Como **cliente**, quiero enviar una solicitud de cotización o de pedido con varios productos y sus cantidades, para pedir en un solo paso. | RF-04 | App   | Debe      | 5      | 1       |
| HU-07 | Como **cliente**, quiero recibir una referencia única al enviar, para identificar mi solicitud con FESA.                                   | RF-05 | App   | Debe      | 3      | 1       |
| HU-08 | Como **cliente**, quiero ver mis solicitudes con su estado actual, para saber en qué va cada una.                                          | RF-06 | App   | Debe      | 3      | 2       |
| HU-09 | Como **cliente**, quiero ver el historial de cambios de una solicitud, para saber quién la atendió y cuándo.                               | RF-07 | App   | Debería   | 3      | 2       |
| HU-10 | Como **cliente**, quiero recibir un aviso en el teléfono cuando cambia el estado de mi solicitud, para no tener que consultar.             | RF-12 | App   | Debería   | 5      | 3       |
| HU-11 | Como **personal de ventas**, quiero ver las solicitudes pendientes y buscarlas por referencia o cliente, para atenderlas en orden.         | RF-09 | Web   | Debe      | 3      | 2       |
| HU-12 | Como **personal de ventas**, quiero cambiar el estado de una solicitud con una observación, para dejar constancia de lo hecho.             | RF-10 | Web   | Debe      | 5      | 2       |
| HU-13 | Como **administrador**, quiero crear, editar y desactivar productos, para mantener el catálogo al día.                                     | RF-08 | Web   | Debería   | 5      | 3       |
| HU-14 | Como **administrador**, quiero registrar clientes y vincularles usuarios, para que cada persona pida en nombre de su empresa.              | RF-08 | Web   | Debería   | 3      | 3       |
| HU-15 | Como **administrador**, quiero ver cuántas solicitudes hay por estado y por período, para medir la atención comercial.                     | RF-11 | Web   | Podría    | 3      | 4       |

**Total:** 15 historias, 52 puntos. Base ✅ = ya funciona en el repositorio.

## Criterios de aceptación

- **HU-01.** Con credenciales válidas entra y la sesión se conserva al cerrar la app; con inválidas ve
  "El correo o la contraseña no son correctos." y conserva el correo escrito; al cerrar sesión no
  quedan datos privados en pantalla.
- **HU-02.** Nombre, correo y contraseña de al menos 10 caracteres; un correo repetido se rechaza con
  un mensaje claro; la cuenta nueva siempre tiene rol cliente.
- **HU-03.** Solo un administrador cambia roles; el cambio aplica en la siguiente acción del usuario.
- **HU-04.** La búsqueda encuentra por nombre o código sin distinguir mayúsculas; sin resultados se
  ofrece quitar filtros; los productos inactivos no aparecen.
- **HU-05.** Muestra foto, código, categoría, descripción, disponibilidad en texto y precio de
  referencia; un producto inexistente muestra "Producto no disponible".
- **HU-06.** Al menos un producto; cantidades enteras mayores que cero; comentario de hasta 500
  caracteres; si falla, lo escrito se conserva.
- **HU-07.** La referencia es única aun con envíos simultáneos (por ejemplo `COT-2026-0001` o
  `PED-2026-0001`) y se muestra con fecha y estado "Pendiente de revisión".
- **HU-08.** El cliente solo ve las solicitudes de su empresa; el estado se dice con texto además de
  color; puede filtrar por estado.
- **HU-09.** Cada cambio muestra estado anterior y nuevo, quién, cuándo y la observación, en orden.
- **HU-10.** El aviso llega solo al cliente de esa solicitud, dice la referencia y el nuevo estado, y
  al tocarlo abre la solicitud. Si el cliente no dio permiso, la app sigue funcionando.
- **HU-11.** Lista ordenada por antigüedad; búsqueda por referencia o nombre del cliente.
- **HU-12.** Solo transiciones permitidas; la observación es obligatoria; el historial guarda quién y
  cuándo; el cambio se ve de inmediato en el panel y en la app.
- **HU-13.** Código único; precio no negativo; desactivar no borra (las solicitudes antiguas siguen
  mostrando el producto).
- **HU-14.** RNC único por cliente; un usuario cliente pertenece a un solo cliente.
- **HU-15.** Los totales coinciden con una consulta SQL sobre los mismos datos.

## Fuera de esta versión

Pagos en línea y facturación · conexión con el inventario o el ERP de FESA · chat con ventas ·
publicación en App Store y Google Play (se entrega APK de prueba) · modo sin conexión.
