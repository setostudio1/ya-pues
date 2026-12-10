# Changelog

Todos los cambios relevantes de **Ya Pues** se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto se adhiere al [Versionado Semántico](https://semver.org/lang/es/).

## Cómo versionamos

El equipo aplica Versionado Semántico con el formato `MAJOR.MINOR.PATCH`:

- **MAJOR**: se incrementa cuando se introducen cambios incompatibles con versiones anteriores (por ejemplo, rediseños que rompen flujos existentes o cambios en la estructura de datos).
- **MINOR**: se incrementa cuando se agrega funcionalidad nueva compatible con versiones anteriores.
- **PATCH**: se incrementa cuando se corrigen errores o se realizan mejoras preventivas, de documentación o de mantenimiento que no alteran la funcionalidad.

**Regla del equipo:** un issue cerrado = una versión nueva. Cada entrada de este archivo indica el tipo de cambio, la justificación SemVer y el enlace al issue que la origina.

Este registro comienza en la versión base `1.1.0`, publicada en Google Play Console (Prueba interna).

## [Unreleased]

## [1.9.0] - Pendiente de publicación

### Added

- **Tipo de cambio:** Perfectivo (`MINOR`).
- **Justificación SemVer:** Se propone MINOR porque los avisos incorporan personalización por tarea, tiempo restante y momento del recordatorio, de forma compatible con las tareas y horarios existentes. Pendiente de aprobación del equipo en el PR.
- **Issue relacionado:** [#84 - Notificaciones dinámicas y personalizadas según la tarea](https://github.com/setostudio1/ya-pues/issues/84).
- **Detalle:** Mensajes con personalidad de YaPues para avisos anticipados, últimos minutos, hora límite y regreso tras posponer. El nombre y el tiempo restante se calculan para la hora programada del aviso en Android, iOS y web. Varias frases por etapa evitan repetir siempre el mismo mensaje, con selección estable por tarea y aviso. Al sincronizar se sustituyen los avisos genéricos pendientes conservando sus horarios; los antiguos avisos que podrían estar pospuestos se respetan hasta su entrega. Crear, editar y volver a posponer usan el contenido nuevo. La prueba de 10 segundos muestra un ejemplo identificado como tal.
- **Publicación:** Versión 1.9.0 preparada exclusivamente para el issue #84. Pendientes prueba en dispositivo, revisión de otra integrante, decisión de versión y publicación.

## [1.8.0] - Pendiente de publicación

### Added

- **Tipo de cambio:** Perfectivo (`MINOR`).
- **Justificación SemVer:** Se propone MINOR porque se incorporan recompensas de racha compatibles con las cuentas, tareas y completaciones existentes. Pendiente de aprobación del equipo en el PR.
- **Issue relacionado:** [#60 - Logros de racha](https://github.com/setostudio1/ya-pues/issues/60).
- **Detalle:** Insignias de 3, 7 y 30 días en Racha, con estados Bloqueada y Ganada. Se reconocen rachas históricas y se guardan los logros por cuenta al completar tareas; abrir Racha recupera hitos anteriores y permite reintentar ante errores. La colección solo añade insignias: interrumpir la racha, archivar tareas o cerrar sesión no las revoca. Se conservan el cálculo de racha actual, el contraste, Perfil y Mis tareas.
- **Publicación:** Versión 1.8.0 preparada exclusivamente para el issue #60. Pendientes comprobación visual, revisión de otra integrante, decisión de versión y publicación.

## [1.7.0] - Pendiente de publicación

### Added

- **Tipo de cambio:** Perfectivo (`MINOR`).
- **Justificación SemVer:** Se propone MINOR porque se añade la sección Mis tareas y una navegación equilibrada sin cambiar el formato de las tareas ni el cálculo de la racha. Pendiente de aprobación del equipo en el PR.
- **Issue relacionado:** [#79 - Nueva sección Mis tareas y reorganización de la barra de navegación](https://github.com/setostudio1/ya-pues/issues/79).
- **Detalle:** La barra queda ordenada como Inicio, Mis tareas, Crear, Racha y Perfil, con dos pestañas a cada lado y el botón Crear centrado. Mis tareas permite consultar pendientes (incluidas las vencidas sin completar) e historial de completadas y archivadas. Las pendientes conservan sus acciones; las completadas permiten archivar con confirmación y las archivadas quedan para consulta. Inicio mantiene la tarea destacada y la racha semanal y enlaza con Mis tareas.
- **Publicación:** Versión 1.7.0 preparada en configuración, paquete y lockfile. Esta entrega corresponde únicamente al issue #79 y depende del Perfil del #58; faltan prueba visual, revisión y publicación.

## [1.6.0] - 2026-12-09

### Added

- **Tipo de cambio:** Perfectivo (`MINOR`)
- **Justificación SemVer:** Se incrementa el dígito MINOR porque se incorpora una mejora funcional de accesibilidad visual: la barra de progreso de racha pasa a cumplir el contraste mínimo de 3:1 para componentes gráficos (WCAG 2.1 AA, criterio 1.4.11) en modo claro y oscuro, de forma compatible con versiones anteriores y sin cambiar el cálculo de rachas.
- **Issue relacionado:** [#61 - Contraste de la barra de progreso de racha](https://github.com/setostudio1/ya-pues/issues/61)
- **Detalle:** Ajuste de tokens en colors.ts y StreakOverview.tsx para alcanzar un contraste mínimo de 3:1 entre la barra de progreso de racha y su fondo en modo claro y modo oscuro.

## [1.5.0] - Pendiente de publicación

### Added

- **Tipo de cambio:** Perfectivo (`MINOR`).
- **Justificación SemVer:** Se propone MINOR porque se añade una pestaña de cuenta y ajustes con elección de tema persistente, compatible con las cuentas y tareas existentes. Pendiente de aprobación del equipo en el PR.
- **Issue relacionado:** [#58 - Pantalla nueva: Perfil y ajustes](https://github.com/setostudio1/ya-pues/issues/58).
- **Detalle:** Perfil reúne nombre y correo, tema Sistema/Claro/Oscuro, avisos de tareas, recordatorio diario, política de privacidad y versión de Ya Pues. La elección de tema se restaura al abrir la app y se aplica a pantallas, barra de estado y controles nativos. Cerrar sesión se mueve desde Inicio a Perfil y requiere confirmación con opción de cancelar; la acción se bloquea mientras se procesa y conserva los datos de la cuenta.
- **Publicación:** Versión 1.5.0 preparada en configuración, paquete y lockfile. Pendientes prueba en dispositivo, aprobación de otra integrante y publicación. Esta entrada corresponde únicamente al issue #58.

## [1.4.0] - Pendiente de publicación

### Added

- **Tipo de cambio:** Perfectivo (`MINOR`).
- **Justificación SemVer:** Se propone MINOR porque se incorpora un recorrido inicial compatible con las cuentas, tareas y flujos existentes. Pendiente de aprobación del equipo en el PR.
- **Issue relacionado:** [#55 - Onboarding para quien abre la app por primera vez](https://github.com/setostudio1/ya-pues/issues/55).
- **Detalle:** Cuatro pasos sobre tarea, recordatorio, compromiso y racha, con progreso, navegación anterior/siguiente y “Saltar” en todos los pasos. El compromiso explica la firma y el botón Completar de Inicio, sin referencias al antiguo paso `set-proof`. Al saltar o finalizar se guarda una preferencia por instalación; el recorrido no vuelve a aparecer al reabrir la app ni al cerrar sesión. El arranque espera a leer esa preferencia para evitar mostrar una pantalla incorrecta. Se conservan Login, registro y `start-page`, y se reutilizan los temas claro y oscuro.
- **Publicación:** Versión 1.4.0 preparada en la configuración y el paquete. Pendientes revisión de otra integrante, prueba en dispositivo y publicación; esta entrada corresponde únicamente al issue #55.

## [1.3.0] - Pendiente de publicaci?n

### Added

- **Tipo de cambio:** Perfectivo (`MINOR`).
- **Justificaci?n SemVer:** Se propone MINOR porque el modo oscuro a?ade una capacidad compatible con los flujos y datos existentes; la paleta clara conserva sus 34 valores. Pendiente de aprobaci?n del equipo en el PR.
- **Issue relacionado:** [#54 - Dark Mode: la app sigue el tema del celular](https://github.com/setostudio1/ya-pues/issues/54).
- **Detalle:** Paletas con los mismos 34 tokens, tema reactivo con `useColorScheme` en todas las pantallas, navegaci?n, formularios y avisos; barra de estado y arranque adaptables en Android, iOS y web. No requiere un ajuste manual ni dependencias nuevas.
- **Publicaci?n:** Versi?n preparada en `app.json`, `package.json` y lockfile. Publicar despu?s de la aprobaci?n de otro integrante y la comprobaci?n visual en dispositivo; esta entrada corresponde ?nicamente al issue #54.

## [1.2.1] - 2026-12-09

### Fixed

- **Tipo de cambio:** Correctivo (`PATCH`)
- **Justificación SemVer:** Se incrementa el dígito PATCH porque se corrige la política de privacidad (`privacidad.html`) añadiendo la etiqueta `<title>` y la declaración del permiso de calendario, además de habilitar su acceso directo desde la aplicación sin romper compatibilidad.
- **Issue relacionado:** [#57 - Política de privacidad completa y accesible desde la app](https://github.com/setostudio1/ya-pues/issues/57)
- **Detalle:** Inclusión de `<title>` y declaración de uso de calendario (`expo-calendar`) en `privacidad.html`, y enlace accesible desde la app hacia la política de privacidad.

## [1.2.0] - 2026-12-09

### Added

- **Tipo de cambio:** Perfectivo (`MINOR`)
- **Justificación SemVer:** Se incrementa el dígito MINOR porque se incorporan mejoras funcionales de accesibilidad (áreas táctiles mínimas de 48×48 dp y soporte para lectores de pantalla/texto grande) compatibles con versiones anteriores.
- **Issue relacionado:** [#56 - Accesibilidad: áreas táctiles y prueba con TalkBack](https://github.com/setostudio1/ya-pues/issues/56)
- **Detalle:** Ajuste de áreas táctiles a un mínimo de 48×48 dp y verificación de etiquetas de accesibilidad para TalkBack y letra grande en `HomeHeader`, `TaskCardActions`, `IntensityChip`, `TaskInvitation` y `ReminderScreen`.

## [1.1.2] - 2026-12-09

### Fixed

- **Tipo de cambio:** Correctivo (`PATCH`)
- **Justificación SemVer:** Se incrementa el dígito PATCH porque se corrige el ícono de navegación de la pestaña Racha sin añadir nueva funcionalidad ni romper compatibilidad.
- **Issue relacionado:** [#59 - Ícono correcto en la pestaña Racha](https://github.com/setostudio1/ya-pues/issues/59)
- **Detalle:** Reemplazo del ícono `person` por un ícono de racha y confirmación de la etiqueta accesible `"Racha"` en la barra inferior.

## [1.1.1] - 2026-12-09

### Added

- **Tipo de cambio:** Preventivo (`PATCH`)
- **Justificación SemVer:** Se incrementa el dígito PATCH porque se incorpora documentación de control de versiones (`CHANGELOG.md`) sin alterar la funcionalidad ni la API de la aplicación.
- **Issue relacionado:** [#53 - Crear notas de versión (CHANGELOG)](https://github.com/setostudio1/ya-pues/issues/53)
- **Detalle:** Creación del registro oficial de cambios a partir de la versión base `1.1.0` para documentar cada issue del hito final.

## [1.1.0] - 2026-12-01

### Added

- **Tipo de cambio:** Línea base publicada en Google Play Console (Prueba interna)
- **Detalle:** Versión inicial registrada en el historial de cambios sobre la cual se aplican las mejoras de la versión final.

[Unreleased]: https://github.com/setostudio1/ya-pues/compare/v1.9.0...HEAD
[1.9.0]: https://github.com/setostudio1/ya-pues/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/setostudio1/ya-pues/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/setostudio1/ya-pues/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/setostudio1/ya-pues/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/setostudio1/ya-pues/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/setostudio1/ya-pues/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/setostudio1/ya-pues/compare/v1.2.1...v1.3.0
[1.2.1]: https://github.com/setostudio1/ya-pues/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/setostudio1/ya-pues/compare/v1.1.2...v1.2.0
[1.1.2]: https://github.com/setostudio1/ya-pues/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/setostudio1/ya-pues/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/setostudio1/ya-pues/releases/tag/v1.1.0
