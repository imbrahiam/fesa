# Revisión por pares con otro equipo (LU-10)

Intercambio de la Semana 5: otro equipo del curso prueba nuestro APK y nosotros el suyo. Responsable:
Luis (calidad). Tarjeta: `docs/tareas.md` → LU-10 (issue #52). Vence el 17 dic.

## 1. Acordar el intercambio

Mensaje para el otro equipo (WhatsApp o foro del curso):

> Hola, somos el equipo de FESA (ferretería: catálogo y solicitudes de cotización o pedido desde el
> teléfono). Para la revisión por pares de la Semana 5, ¿intercambiamos? Ustedes prueban nuestro APK
> y nosotros el suyo. Les toma unos 20 minutos; abajo va la guía y un formato para reportar. Nos
> gustaría tener los reportes antes del 16 dic para corregir antes de la entrega.

Anotar aquí cuando se acuerde:

| Equipo | Proyecto | Contacto | Fecha del acuerdo | Enviamos APK | Recibimos su APK |
| ------ | -------- | -------- | ----------------- | ------------ | ---------------- |
|        |          |          |                   |              |                  |

## 2. Guía para el equipo que nos prueba

**Instalar.** Descargar el APK desde el enlace que les enviamos (Android 8 o superior). Si el
teléfono lo bloquea: Ajustes → Seguridad → permitir instalar apps de esta fuente. La app usa el
servidor de pruebas `https://fesa.brahiam.com`, así que sirve con datos móviles o cualquier Wi-Fi.

**Usuario de prueba:** `cliente@fesa.test`, clave `fesa-demo-2026`. También pueden crear su propia
cuenta desde la app.

**Qué probar** (unos 20 minutos):

1. Iniciar sesión con una clave equivocada y luego con la correcta.
2. Buscar `martillo`, buscar por código (`fer-0001`) y filtrar por la categoría «Plomería».
3. Abrir el detalle de un producto.
4. Agregar dos productos con cantidades distintas y enviar una **cotización**; anotar la referencia
   (`COT-2026-…`). Repetir como **pedido**.
5. Abrir «Solicitudes» y ver el estado y el historial de lo enviado.
6. Cerrar la app por completo, volver a abrirla y luego «Cuenta» → «Cerrar sesión».
7. Lo que se les ocurra: textos cortados, botones que no responden, modo oscuro, sin internet.

**Cómo reportar.** Un bloque por error:

```text
Equipo que reporta:
Fecha:
Teléfono y versión de Android:
Severidad: crítico | medio | menor
Qué hice (pasos):
Qué esperaba:
Qué pasó:
Captura o video: (adjuntar)
```

Severidad: **crítico** = no deja completar una tarea principal (entrar, buscar, enviar una solicitud)
o se cierra la app; **medio** = la tarea se completa pero con un error visible o datos equivocados;
**menor** = textos, diseño u ortografía.

## 3. Registrar lo que nos reporten

Un issue por error, con las etiquetas `revisión-pares` y `bug`. El título lleva la severidad y el
nombre del equipo; el cuerpo copia el bloque del reporte tal como llegó.

```sh
gh issue create \
  --title "[crítico] Revisión pares (Equipo X): la app se cierra al enviar un pedido" \
  --label "revisión-pares" --label "bug" \
  --body-file reporte.txt
```

Los **críticos** se asignan a su responsable al crearlos (`--assignee <usuario>`), según la capa
de `ownership.json`: app y panel → Brahiam, servidor y API → Enderson, base de datos → Oliver.
Los medios y menores se reparten en la reunión del equipo.

| Issue | Severidad | Resumen | Responsable | Estado |
| ----- | --------- | ------- | ----------- | ------ |
|       |           |         |             |        |

## 4. Lo que les reportamos a ellos

Probamos su APK con la misma guía (adaptada a su proyecto) y les enviamos los reportes con el
formato de arriba. Al terminar, se deja este resumen como comentario en el issue #52:

```md
**Revisión por pares — Equipo X (proyecto Y), <fecha>**

Probamos su APK en <teléfono, Android N> durante <minutos>. Les enviamos N reportes:

| #   | Severidad | Resumen |
| --- | --------- | ------- |
| 1   | crítico   |         |

Lo que funcionó bien: …
Recomendación principal: …
```

## 5. Cierre de la tarjeta

- [ ] Acuerdo anotado en la tabla del punto 1
- [ ] Al menos un issue `revisión-pares` con equipo, fecha y severidad
- [ ] Críticos asignados a su responsable
- [ ] Comentario de resumen en el issue #52
