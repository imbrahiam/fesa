# Reglas de negocio — FESA Digital

## 1. Objetivo

Este documento establece las reglas de negocio para la gestión de solicitudes de cotización y pedidos de FESA Digital. Define los estados de las solicitudes, las transiciones permitidas, los permisos según el rol del usuario, las observaciones requeridas, el historial de cambios y el formato de las referencias.

Estas reglas son la fuente oficial para implementar la lógica de solicitudes en la aplicación móvil, el panel web y el backend.

## 2. Roles y permisos

El sistema maneja tres roles:

- **customer (Cliente):** puede crear solicitudes de cotización y pedidos, consultar las solicitudes de su empresa y su historial. Únicamente puede cancelar sus propias solicitudes cuando se encuentran en estado `pending`.
- **sales (Personal de ventas):** puede consultar todas las solicitudes y sus historiales, así como realizar los cambios de estado permitidos.
- **admin (Administrador):** tiene los mismos permisos de gestión de solicitudes que ventas, además de los permisos administrativos definidos en la especificación del proyecto.

El rol del usuario y su relación con el cliente deben obtenerse de la sesión autenticada. Nunca deben aceptarse como datos confiables enviados por el usuario.

Un cliente no puede consultar solicitudes pertenecientes a otra empresa. Cuando intente acceder a una solicitud ajena, el sistema debe responder como si no existiera.

## 3. Estados de las solicitudes

Una solicitud puede tener uno de los siguientes estados:

| Código       | Nombre visible        | Descripción                                                                | Estado final |
| ------------ | --------------------- | -------------------------------------------------------------------------- | ------------ |
| `pending`    | Pendiente de revisión | La solicitud acaba de ser creada y espera atención del personal de ventas. | No           |
| `in_review`  | En revisión           | El personal de ventas está revisando la solicitud.                         | No           |
| `quoted`     | Cotizada              | Se ha preparado una cotización para el cliente.                            | No           |
| `confirmed`  | Confirmada            | El cliente aceptó la cotización o se confirmó el pedido.                   | No           |
| `dispatched` | Despachada            | El pedido ha sido despachado.                                              | No           |
| `delivered`  | Entregada             | El pedido fue entregado.                                                   | Sí           |
| `cancelled`  | Cancelada             | La solicitud fue cancelada.                                                | Sí           |

Los estados `delivered` y `cancelled` son finales. Una solicitud que alcance cualquiera de ellos no puede continuar hacia otro estado.

## 4. Transiciones permitidas

Las únicas transiciones autorizadas son las siguientes:

| Estado inicial            | Estado final | Rol autorizado         | Condición                                                 |
| ------------------------- | ------------ | ---------------------- | --------------------------------------------------------- |
| `pending`                 | `in_review`  | sales, admin           | Sin condición adicional.                                  |
| `pending`                 | `cancelled`  | customer, sales, admin | El cliente solamente puede cancelar una solicitud propia. |
| `in_review`               | `quoted`     | sales, admin           | La solicitud debe ser de tipo `quote`.                    |
| `in_review`               | `confirmed`  | sales, admin           | La solicitud debe ser de tipo `order`.                    |
| `quoted`                  | `confirmed`  | sales, admin           | El cliente debe haber aceptado la cotización.             |
| `confirmed`               | `dispatched` | sales, admin           | Sin condición adicional.                                  |
| `dispatched`              | `delivered`  | sales, admin           | Sin condición adicional.                                  |
| Cualquier estado no final | `cancelled`  | sales, admin           | Sin condición adicional.                                  |

Cualquier transición que no aparezca en esta tabla debe ser rechazada por el sistema.

Un cliente solamente puede cancelar solicitudes propias que estén en estado `pending`. No puede cambiar otros estados ni cancelar solicitudes de otras empresas.

Ventas y administración pueden cancelar solicitudes desde cualquier estado no final.

## 5. Observaciones obligatorias

Toda modificación de estado realizada por un usuario con rol `sales` o `admin` debe incluir una observación.

Las observaciones deben cumplir las siguientes condiciones:

- Deben contener entre 1 y 500 caracteres.
- No pueden estar vacías.
- Deben quedar asociadas al registro correspondiente del historial.

Cuando el cliente cancela una solicitud propia desde `pending`, la observación es opcional.

## 6. Historial de solicitudes

Cada solicitud debe mantener un historial de sus cambios de estado.

Al crear una solicitud, el sistema debe registrar automáticamente su estado inicial:

- Estado anterior (`from_status`): `null`.
- Estado nuevo (`to_status`): `pending`.
- Usuario responsable (`changed_by`): el cliente que creó la solicitud.

Cada cambio posterior debe registrar:

- Estado anterior.
- Estado nuevo.
- Usuario que realizó el cambio.
- Fecha y hora del cambio.
- Observación, cuando corresponda.

El historial debe conservar el orden cronológico de los acontecimientos.

Los registros históricos son de solo inserción: no deben modificarse ni eliminarse.

La actualización del estado y la inserción de su registro histórico deben ejecutarse dentro de una misma transacción. Si cualquiera de las dos operaciones falla, ambas deben revertirse.

## 7. Referencias de las solicitudes

Cada solicitud debe recibir una referencia única que permita identificarla durante su gestión.

Los formatos son:

| Tipo de solicitud    | Prefijo | Formato         | Ejemplo         |
| -------------------- | ------- | --------------- | --------------- |
| Cotización (`quote`) | `COT`   | `COT-AAAA-NNNN` | `COT-2026-0001` |
| Pedido (`order`)     | `PED`   | `PED-AAAA-NNNN` | `PED-2026-0001` |

Donde:

- `AAAA` representa el año de creación de la solicitud, calculado según la zona horaria `America/Santo_Domingo`.
- `NNNN` representa el número secuencial de la solicitud para ese tipo y año.
- El número secuencial comienza en `0001`.
- Los números deben completarse con ceros a la izquierda hasta alcanzar cuatro dígitos.
- Si se supera el número `9999`, la secuencia puede crecer a cinco dígitos.

La numeración es independiente para cotizaciones y pedidos.

El contador se reinicia cada año, manteniendo la unicidad de las referencias históricas.

## 8. Generación y unicidad de referencias

La referencia debe generarse en el servidor durante la misma transacción en la que se crea la solicitud.

Para evitar referencias duplicadas cuando se reciben solicitudes simultáneas, el proceso debe:

1. Obtener un bloqueo transaccional mediante `pg_advisory_xact_lock(hashtext('<tipo>-<año>'))`.
2. Consultar el número secuencial más alto del mismo tipo y año.
3. Incrementar el número en uno.
4. Generar la referencia con el formato correspondiente.
5. Guardar la referencia junto con la solicitud.

La base de datos debe mantener una restricción de unicidad sobre el campo `reference`.

Si se produce un conflicto de unicidad, el proceso debe reintentarse una vez.

## 9. Creación de solicitudes

Las solicitudes son creadas exclusivamente por usuarios autenticados con rol `customer` y vinculados a un cliente mediante `customer_id`.

Al crear una solicitud:

- Debe seleccionarse el tipo `quote` o `order`.
- Debe incluirse al menos un producto.
- Las cantidades deben ser números enteros mayores que cero.
- El comentario es opcional y admite hasta 500 caracteres.
- La referencia debe generarse automáticamente.
- El estado inicial debe ser `pending`.
- Debe registrarse el primer evento del historial.

El cliente no puede establecer manualmente su rol, su empresa, la referencia ni el estado inicial mediante los datos enviados a la solicitud.

## 10. Reglas generales de validación

- Los productos inactivos o inexistentes no pueden incluirse en nuevas solicitudes.
- Las solicitudes deben conservar la información de los productos y sus precios de referencia al momento de su creación.
- Las solicitudes anteriores deben mantener su información aunque un producto sea desactivado posteriormente.
- Los clientes solamente pueden consultar solicitudes pertenecientes a su empresa.
- Las transiciones de estado deben validarse tanto en la interfaz como en el servidor.
- La validación del servidor es obligatoria y no puede depender exclusivamente de los controles visuales de la aplicación.

## 11. Consideraciones para la implementación

La lógica de autorización y transición de estados debe mantenerse centralizada para que la aplicación móvil, el panel web y el backend apliquen las mismas reglas.

La función compartida para validar transiciones será:

`canTransition(from, to, role, type)`

Su implementación corresponde al módulo:

`src/features/requests/request-status.ts`

La función de formato de referencias será:

`formatReference(type, year, sequence)`

Su implementación corresponde al módulo:

`src/features/requests/request-reference.ts`

Ambas funciones deben contar con pruebas automatizadas.

---

**Documento:** Reglas de negocio — FESA Digital  
**Tarea:** EN-02  
**Responsable:** Enderson Estrella  
**Versión:** 1.0
