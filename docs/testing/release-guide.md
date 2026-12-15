# FESA Digital · Guía por rol y verificación de la candidata

Corte del 15 de diciembre de 2026. La candidata de pruebas incluye la cancelación de solicitudes y el panel de ventas. Las capturas del móvil proceden de la beta de Semana 6. Las del panel corresponden a la prueba local posterior. Los datos son ficticios.

## Cliente · Solicitar y consultar

1. Instale la candidata de prueba en Android ARM64 y utilice una cuenta de cliente vinculada a una empresa activa. Si acaba de registrarse, solicite la vinculación al administrador.
2. En Catálogo, busque por nombre o código. Revise la foto, el precio de referencia y la disponibilidad. Agregue productos y abra el borrador.
3. Elija pedido o cotización, revise las cantidades enteras positivas y pulse Enviar solicitud. Guarde la referencia. Si aparece el aviso de permisos, puede continuar sin concederlo.
4. Abra Solicitudes y busque la referencia. Compare cantidades, estado e historial. Deslice para actualizar. Solo el creador de una solicitud pendiente puede cancelarla. La cancelación es definitiva y exige confirmación.

| Catálogo                           | Confirmación                           | Detalle                           |
| ---------------------------------- | -------------------------------------- | --------------------------------- |
| ![Catálogo](release/android-1.png) | ![Confirmación](release/android-3.png) | ![Detalle](release/android-5.png) |

## Ventas · Atender una solicitud

Abra Solicitudes y filtre por referencia, razón social o estado. Seleccione la referencia y compruebe los artículos. Escriba una observación antes de elegir el nuevo estado. Para confirmar una cotización, compruebe primero que el cliente la aceptó. Si otra persona ya hizo el cambio, lea el historial actualizado antes de volver a intentarlo.

![Historial de la solicitud de prueba](release/history.png)

## Administración · Catálogo, empresas y acceso

En Productos, elija Crear o Editar. Use un código único y un precio de referencia no negativo. Para retirar un producto del catálogo, desactívelo. Las solicitudes anteriores conservan sus líneas.

![Edición de producto](release/products.png)

En Clientes, registre la razón social y un RNC de nueve dígitos o una cédula de once. Revise los usuarios vinculados antes de desactivar una empresa.

![Edición de empresa](release/customers.png)

En Usuarios, seleccione Editar y asigne el rol. Para un cliente, seleccione una empresa activa. Las cuentas de ventas y administración quedan sin empresa. Un administrador no puede quitarse su propio rol.

![Cambio de rol](release/users.png)

## Informe de pruebas

Se verificó el código de la revisión 146414c. La candidata Android se compiló desde 631a274, con el mismo código de aplicación. La única diferencia respecto de 146414c es la documentación de respaldo.

| Comprobación                 | Resultado y evidencia                                                                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pruebas automatizadas        | 183 pruebas aprobadas en 20 archivos con PostgreSQL local. Compilación web correcta.                                                                                                            |
| Solicitud y cambio de estado | En una copia local aislada se creó COT-2026-0004 por API. Ventas la encontró por referencia y registró «Recibida por ventas». La API del cliente devolvió dos entradas y el estado En revisión. |
| Observación obligatoria      | En Chrome, el panel rechazó el cambio sin observación.                                                                                                                                          |
| Cancelación                  | COT-2026-0005 se canceló por API. Una segunda cancelación devolvió 409. Es una referencia del ensayo local, independiente de la beta pública.                                                   |
| Administración               | Se abrieron los tres formularios en Chrome. Se probaron duplicados, vínculos y permisos en PostgreSQL. Ventas consultó productos y empresas sin edición.                                        |
| Acceso de clientes           | Las rutas de ventas, productos y usuarios redirigieron al cliente fuera del área restringida.                                                                                                   |
| Avisos                       | Se simuló el envío. Se verificaron destinatarios y retiro de tokens caducados. Falta la recepción real en un dispositivo configurado.                                                           |
| APK                          | Gradle compiló la versión ARM64 y apksigner verificó la firma v2 de pruebas. No se instaló esta candidata en un Android físico.                                                                 |

**Defectos y límites.** Se corrigió un defecto medio de navegación que ofrecía al cliente la bandeja reservada a ventas. No se observaron fallos críticos durante estas comprobaciones. La prueba local no acredita la ejecución del plan completo de 49 casos ni el umbral de aprobación del 90 %.

**Antes de distribuir.** Validar el flujo desde la app instalada y el servidor de pruebas actualizado, la recepción de avisos con un proyecto Expo configurado, los reportes y el resultado del [plan de pruebas](test-plan.md). El [ensayo de recuperación](recovery.md) documenta los resultados locales. Esta candidata utiliza la firma de pruebas del proyecto y no se ha publicado.
