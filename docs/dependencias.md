# Qué bloquea a qué

Mapa de las tareas de código de [`tareas.md`](tareas.md): qué está hecho y qué espera a otra tarea.
Una flecha `A --> B` significa que B no se puede terminar hasta que A esté en `main`. El líder
actualiza este archivo cada vez que integra un PR.

**Actualizado:** 13 dic, después de la #79 (EN-04 integrada y desplegada). Enviar una solicitud desde la app ya funciona contra el servidor público (BR-03 terminada). EN-03 está aprobada en la #80 y espera que Enderson resuelva un conflicto.

```mermaid
flowchart LR
  classDef done fill:#d8ecd9,stroke:#3c7a45,color:#1d3b22
  classDef review fill:#d9e8f5,stroke:#3a6d99,color:#1b3550
  classDef ready fill:#fbe9c8,stroke:#b07a1c,color:#4a3208
  classDef blocked fill:#ececec,stroke:#9a9a9a,color:#555555

  subgraph Oliver
    OL04["OL-04 Tablas de solicitudes"]
    OL05["OL-05 Búsqueda con índice"]
    OL06["OL-06 Respaldo"]
  end

  subgraph Enderson
    EN02["EN-02 Reglas de negocio"]
    EN03["EN-03 API detalle de producto · #80"]
    EN04["EN-04 API registrar solicitud"]
    EN05["EN-05 API mis solicitudes"]
    EN06["EN-06 API cambio de estado"]
    EN07["EN-07 Notificaciones push"]
    EN08["EN-08 Roles, productos y clientes"]
    EN09["EN-09 Reportes"]
  end

  subgraph Luis
    LU09["LU-09 Postgres en CI"]
    LU13["LU-13 Arreglar Dockerfile"]
    LU06["LU-06 Plan de pruebas"]
    LU07["LU-07 Pruebas del flujo completo"]
    LU12["LU-12 Probar la beta en un teléfono"]
    LU05["LU-05 Servidor público"]
  end

  subgraph Brahiam
    BR03["BR-03 App: nueva solicitud"]
    BR04["BR-04 App: mis solicitudes"]
    BR05["BR-05 Panel: solicitudes"]
    BR06["BR-06 App: avisos · registro listo"]
    BR07["BR-07 Panel: administración"]
    BR08["BR-08 Panel: reportes"]
  end

  EN02 --> OL04
  EN02 --> EN04
  OL04 --> EN04
  LU09 --> EN03
  LU09 --> EN04
  EN04 --> EN05
  EN04 --> EN06
  EN04 --> BR03
  EN05 --> BR04
  EN06 --> BR04
  EN06 --> BR05
  EN06 --> EN07
  EN07 --> BR06
  OL04 --> EN08
  EN08 --> BR07
  EN06 --> EN09
  EN09 --> BR08
  OL04 --> OL05
  OL04 --> OL06
  BR03 --> LU12
  LU06 --> LU07
  EN06 --> LU07

  class LU05,EN02,LU09,LU13,LU06,OL04,EN04,BR03 done
  class EN03 review
  class EN05,EN06,EN08,OL05,OL06,LU12 ready
  class EN07,EN09,LU07,BR04,BR05,BR06,BR07,BR08 blocked
```

Colores: verde hecho, azul en revisión, ámbar se puede hacer ya, gris esperando a otra tarea.

## Ahora mismo

| Quién    | Puede avanzar ya                                                  | Esperando                                  |
| -------- | ----------------------------------------------------------------- | ------------------------------------------ |
| Oliver   | OL-05 y OL-06 (Sprints 3 y 4)                                     | —                                          |
| Enderson | **EN-05 y EN-06**, la ruta crítica; el conflicto de la #80; EN-08 | —                                          |
| Luis     | LU-10, LU-11 y LU-12 con el APK que genera Brahiam                | LU-07 espera a EN-06                       |
| Brahiam  | APK del incremento y fichas (BR-09)                               | BR-04 espera a EN-05; BR-05 espera a EN-06 |

El camino que define la fecha de la beta: **EN-05 → BR-04** para la Semana 5 y **EN-06 → BR-05** para la beta. Cada día de
retraso en uno de esos tres retrasa la beta un día.

## Cómo se actualiza

Al integrar un PR, el líder cambia la clase de su tarea a `done` y pasa a `ready` las tareas que ya
no esperan nada (todas sus flechas de entrada salen de tareas `done`). Un PR abierto pasa a `review`
con su número en la etiqueta.
