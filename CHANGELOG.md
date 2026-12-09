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

[Unreleased]: https://github.com/setostudio1/ya-pues/compare/v1.1.2...HEAD
[1.1.2]: https://github.com/setostudio1/ya-pues/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/setostudio1/ya-pues/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/setostudio1/ya-pues/releases/tag/v1.1.0
