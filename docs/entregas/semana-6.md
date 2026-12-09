# Semana 6 · Versión beta

**Cierre:** miércoles 16 de diciembre de 2026, 23:58 (antes que la Semana 5). Entrega Brahiam. En la
Semana 7 otro equipo instala la beta y la prueba, así que tiene que funcionar fuera de nuestras
computadoras: APK apuntando al servidor público.

| Entregable en Moodle                                    | Lo produce                     | Tareas    | Listo  |
| ------------------------------------------------------- | ------------------------------ | --------- | ------ |
| 1. Versión beta (APK) con todas las historias «Debe»    | Todos                          | ver abajo | 15 dic |
| 2. Informe de avance técnico                            | Brahiam (lo arma su asistente) | BR-09     | 16 dic |
| 3. `Ficha_Version_Beta_Semana_6.docx`, firmada          | Brahiam (lo arma su asistente) | BR-09     | 16 dic |
| 4. Repositorio con commits de la semana y README al día | Todos; README Brahiam          | —         | 16 dic |

## Alcance de la beta (clasificación MoSCoW)

Propuesta del líder a partir de `backlog.md`. La historia HU-03 (roles) es «Debe» en el backlog,
pero para la beta los roles vienen del seed; su pantalla de administración se queda en el Sprint 3 y
se declara como riesgo.

| Clase   | Historias                                              | Estado esperado el 15 dic                   |
| ------- | ------------------------------------------------------ | ------------------------------------------- |
| Debe    | HU-01, HU-04, HU-05, HU-06, HU-07, HU-08, HU-11, HU-12 | Funcionando en el APK y el panel            |
| Debería | HU-02, HU-03, HU-09, HU-10, HU-13, HU-14               | HU-09 si sale con EN-05; el resto, Sprint 3 |
| Podría  | HU-15                                                  | Sprint 4                                    |

## De dónde sale cada parte

| Parte                         | Fuente                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------- |
| Estado de cada historia       | Issues de historia y PR integrados en `main`.                                    |
| Bugs conocidos con severidad  | Issues con etiqueta `bug` (crítico, medio o menor), del plan de pruebas (LU-06). |
| Decisiones de diseño          | Sección «Decisiones» de la bitácora de los PR y `especificacion.md`.             |
| Riesgos para la defensa       | Esta guía, más lo que cada integrante anote en su autoevaluación.                |
| Clínica de proyectos          | Notas de Luis de la sesión (LU-11).                                              |
| Autoevaluación y coevaluación | Respuestas de cada integrante (EQ-03).                                           |

## Riesgos ya conocidos

- La beta depende del servidor público (LU-05): si no está el 12 dic, el APK solo funciona en la red
  local.
- La administración de roles (HU-03) no tiene pantalla en la beta.
- La plantilla `Ficha_Version_Beta_Semana_6.docx` aún no está descargada: Brahiam la baja de Moodle.
