# Ya pues

App de organización honesta: firmas un compromiso con fecha y hora límite, la app te avisa
cada vez con más urgencia y te ayuda a formar el hábito de cumplir a tiempo, con una racha diaria.

## Cómo correrla

```
npm install
npx expo start
```

Para probar la integración con el calendario usa una **compilación de desarrollo o instalada (SDK 58)**;
`expo-calendar` 58 no está disponible en Expo Go. Puedes generar una compilación con
`npx eas-cli@latest build --profile preview --platform android` (o `ios`).
En el navegador (`npx expo start --web`) los avisos
se muestran como un banner dentro de la app, con sonido y vibración si el dispositivo lo permite.
Si cambiaste de versión o de rama, usa `npx expo start --clear`.

## Notificaciones dinámicas — Issue #84

Los avisos de tareas incluyen el nombre y el tiempo hasta el plazo en su hora programada.
El tono cambia entre días de anticipación, horas, menos de una hora, últimos 15 minutos,
hora límite y regreso después de posponer. Cada etapa tiene varias frases con selección
estable por tarea y aviso. Se usa el mismo contenido en Android, iOS y el banner web.

Los horarios y la cantidad de avisos se conservan: una tarea nueva avisa al vencer y puede
tener un aviso anticipado de 5 minutos, 10 minutos o varios días. Las tareas anteriores que
no tienen esa opción conservan sus cuatro avisos. Al abrir Inicio se actualiza el texto de
los avisos genéricos pendientes. Un antiguo aviso «¿En serio?» podría haber sido pospuesto:
se deja hasta su entrega para respetar esa pausa; al volver a posponer ya usa el texto nuevo.
El recordatorio diario sigue siendo una invitación general a revisar las tareas.

Para probar [#84](https://github.com/setostudio1/ya-pues/issues/84) en una instalación Android/iOS:

1. Crea una tarea con plazo a 15 minutos y aviso anticipado de 10 minutos. Deja la app en
   segundo plano o bloquea el teléfono. El aviso anticipado debe nombrar la tarea e indicar
   10 minutos hasta el plazo; el de la hora límite debe decir que llegó el momento.
2. Toca el aviso: abre el recordatorio de esa tarea. Posponlo cuando queden más de 10 minutos:
   el siguiente aviso debe hablar de retomar e indicar el tiempo restante después de la pausa.
3. Edita el nombre y el plazo antes de recibir el aviso. Comprueba que usa los datos nuevos
   y que no aparecen duplicados. Completa o elimina la tarea: sus avisos se cancelan.
4. Usa «Probar aviso en 10 segundos»: el contenido se identifica como **Prueba / Ejemplo**,
   sin necesitar una tarea real. Prueba también apagar los avisos y rechazar permisos.

El texto describe el horario programado; el sistema puede retrasar la entrega por ahorro
de batería o permisos. No es un contador que se actualiza dentro de una notificación entregada.
La web muestra avisos mientras la página está abierta. La verificación automatizada se ejecuta
con `node --test --test-isolation=none tests/reminder-messages.test.cjs tests/task-reminders.test.cjs`.

## Insignias de racha

En **Racha** aparecen tres insignias, a los **3, 7 y 30 días consecutivos** con tareas
completadas. Se reconoce la mejor racha histórica, incluidas las tareas archivadas. Cada
insignia pasa de **Bloqueada** a **Ganada** y se guarda por cuenta; una interrupción de la
racha o cerrar sesión conserva lo ganado. Varias tareas el mismo día cuentan como un día.

Para probar [#60](https://github.com/setostudio1/ya-pues/issues/60), usa una cuenta de prueba
con completaciones en tres fechas consecutivas distintas, sin fechas futuras. Abre Racha:
3 días debe estar Ganada; 7 y 30, Bloqueadas. Reabre la app y comprueba que se conserva.
Simula después una interrupción: el número de días actual puede volver a cero, pero la
insignia sigue ganada. Repite con 7 y 30 días y verifica que otra cuenta conserva sus propios
logros. Estas simulaciones también están cubiertas por las pruebas automatizadas.

La colección se guarda localmente en `ya-pues:streak-badges:v1:<id de cuenta>` y se actualiza
al completar tareas y al abrir Racha. Un error al guardar insignias conserva la completación;
la pantalla permite reintentar la sincronización. No hace falta completar tareas nuevas
para reconocer un hito histórico.

## Mis tareas y navegación

La barra inferior se organiza como **Inicio · Mis tareas · Crear · Racha · Perfil**.
Los dos grupos laterales tienen el mismo ancho y el botón Crear ocupa la columna central.

**Mis tareas** muestra dos vistas: **Pendientes**, ordenadas por plazo e incluidas las vencidas
sin completar, e **Historial**, con las completadas más recientes primero, incluidas las archivadas.
Desde Pendientes puedes completar, editar o eliminar con los controles existentes. Las completadas
permiten archivar con confirmación; las archivadas quedan para consulta. El historial conserva
los datos y la racha. Inicio mantiene una tarea destacada y la
racha semanal, y ofrece el acceso **Ver mis tareas**.

Para probar el issue [#79](https://github.com/setostudio1/ya-pues/issues/79), verifica el orden y
centrado de la barra en un celular pequeño, con texto grande y en ambos temas. Crea tareas con
distintos plazos; completa una y comprueba que pasa al historial. Una tarea vencida sin completar
debe seguir en Pendientes. Las completadas archivadas deben continuar en Historial. Comprueba
también que editar vuelve a la lista y que Racha y Perfil conservan sus pantallas respectivas.

## Perfil y ajustes

La pestaña **Perfil** reúne la cuenta, el tema, los recordatorios, la política de privacidad
y la versión de Ya Pues. **Cerrar sesión** está al final de esa pantalla: primero muestra
una confirmación y permite **Cancelar**. El encabezado de Inicio conserva el saludo sin controles de sesión.

Para probar el issue [#58](https://github.com/setostudio1/ya-pues/issues/58), abre Perfil y:

1. Comprueba nombre, correo y versión. Abre la política de privacidad.
2. Elige **Claro**, **Oscuro** y **Sistema**. Recorre otras pantallas, cierra y abre la app;
   la elección debe conservarse. Con Sistema, cambia la apariencia del celular.
3. Activa/desactiva avisos de tareas, guarda una hora de recordatorio diario y luego apágalo.
   Vuelve a abrir Perfil para comprobar los valores guardados.
4. Toca **Cerrar sesión** y **Cancelar**: la sesión continúa. Confirma después con
   **Sí, cerrar sesión**: vuelves al acceso y tus tareas se conservan para el próximo ingreso.

El tema se guarda por instalación en `ya-pues:theme:v1`, sin cambiar la paleta clara.
Los recordatorios utilizan los mismos controles y preferencias de la pantalla Recordatorios.

## Recorrido de primera apertura

Antes del acceso aparecen cuatro pasos: tarea, recordatorio, compromiso y racha. Todos muestran
el progreso y permiten **Saltar**. **Empezar**, al final, y **Saltar** guardan la misma
preferencia local; cerrar sesión no la borra. Login, registro y `start-page` mantienen su flujo.

Para probar el issue [#55](https://github.com/setostudio1/ya-pues/issues/55):

1. Abre una instalación limpia, sin datos anteriores. En web puedes usar un perfil privado nuevo.
2. Comprueba los cuatro pasos, **Anterior**, **Siguiente**, el progreso y ambos temas del celular.
3. Toca **Saltar** en cualquiera de ellos. Cierra completamente la app y vuelve a abrirla: el recorrido ya no aparece.
4. Con otros datos de prueba limpios, recorre los cuatro pasos y toca **Empezar**. Reabre la app: tampoco aparece.
5. Inicia y cierra sesión: el recorrido continúa omitido. En un celular pequeño y con texto grande,
   verifica que puedas desplazarte para alcanzar los botones.

`npx expo start --clear` limpia la caché de Metro, pero conserva esta preferencia. El recorrido
se guarda con AsyncStorage bajo `ya-pues:onboarding-completed:v1`, independiente de la cuenta.
El recorrido explica cómo firmar el compromiso y marcar la tarea como completada en Inicio.

Pruebas automatizadas: `node --test tests/onboarding.test.cjs` (Node 24). En un entorno que
restrinja subprocesos, usa `node --test --test-isolation=none tests/onboarding.test.cjs`.

## Cómo está organizado el código

```
src/
├── app/                 Solo pantallas (Expo Router). La carpeta define la ruta.
│   ├── (auth)/          Acceso, inicio de sesión y registro: /start-page, /login, /register.
│   ├── (new-task)/      Crear tarea paso a paso: /set-date, /set-time, /set-task, /sign.
│   ├── (reminders)/     Avisos 1–4 y configuración: /notification-1…4, /reminders-preview.
│   ├── (tabs)/          Inicio, Racha y Tarea creada, con la barra inferior.
│   ├── edit-task/[id]   Editar una tarea pendiente o vencida.
│   └── welcome.tsx      Bienvenida después de entrar.
├── components/
│   ├── ui/              Piezas reutilizables: Button, BackButton, Screen, InputField, BottomNav…
│   ├── auth/            Formularios de acceso.
│   ├── home/            Inicio: saludo, racha semanal, tarjetas de tareas y sus acciones.
│   ├── streak/          Racha: mascota con los días y progreso.
│   ├── task-form/       Vistas de Figma SetDate, SetTime, SetTask, EditTask y sus piezas.
│   └── reminders/       Pantallas de aviso, banner web y configuración de recordatorios.
├── constants/           Todo lo que se cambia a mano:
│   ├── colors.ts        Colores.
│   ├── typography.ts    Fuente, tamaños de letra y estilos de texto.
│   ├── spacing.ts       Espacios, bordes redondeados y grosores.
│   ├── layout.ts        Ancho máximo, sombras y dirección (fila o columna) de los contenedores.
│   ├── routes.ts        Todas las rutas de la app.
│   ├── tasks.ts         Textos de intensidad, meses, días y largo del título.
│   ├── reminders.ts     Textos, tiempos, sonidos y colores de los avisos.
│   └── theme.ts         Junta todo lo anterior en `theme`.
├── context/             Estado compartido: sesión y tarea en creación.
├── hooks/               Cargar tareas, completarlas o borrarlas, cerrar sesión y reprogramar avisos.
├── notifications/       Permisos, avisos por tarea y simulador de avisos para la web.
├── calendar/            Permisos de calendario y sincronización de eventos vinculados.
├── storage/             Guardar y leer con AsyncStorage: tareas, cuentas y preferencias.
├── styles/              CSS para la web.
├── types/               Tipos de TypeScript.
└── utils/               Validaciones, fechas y cálculo de la racha.
```

Ninguna pantalla usa AsyncStorage directamente: todo pasa por `src/storage/` y por el módulo de
notificaciones. Los estilos usan `StyleSheet` con valores de `src/constants/`.

### Quién hizo cada vista

Integrantes: **Sofía Terrazas** (`sofiaterrazas-cyber`) y **SETO Studio** (`setostudio1`).
Todas las rutas se crearon en `78dc917` (SETO Studio); después cada integrante desarrolló estas partes:

| Vista (Figma) | Ruta | SETO Studio | Sofía Terrazas |
| --- | --- | --- | --- |
| Inicio | `/` | Lista de tareas, completar tareas y rediseño visual (`f20dcfe`, `775af3e`) | Saludo con nombre, cerrar sesión y tareas por cuenta (PR #20); tareas vencidas, eliminar y archivar |
| Racha | `/streak` | Cálculo de progreso y pantalla de perfil (`f20dcfe`, `a836d18`) | Organización en componentes (PR #20) |
| Set Date / Set Time / Set Task | `/set-date`, `/set-time`, `/set-task` | Vistas SetDate, SetTime, SetTask, DatePickerColumn, FillForm y SetIntensity (`f20dcfe`, `9d9efbb`) | Validaciones y conexión con el borrador (PR #20) |
| Firma | `/sign` | Pantalla, guardado al firmar y bloqueo de doble guardado (`f20dcfe`) | Guardar la tarea en el primer flujo (PR #14) y avisos al firmar (PR #20) |
| Editar tarea | `/edit-task/[id]` | — | Pantalla EditTask y reprogramación de avisos |
| Tarea creada | `/task-created` | Confirmación con regreso a Inicio (`78dc917`) | Animación de recompensa y NotifyCard |
| Acceso / Login / Registro / Bienvenida | `/start-page`, `/login`, `/register`, `/welcome` | Rutas iniciales (`78dc917`) | Pantallas, cuentas y sesión (PR #18, #20) |
| Avisos 1–4 y Recordatorios | `/notification-1…4`, `/reminders-preview` | Pantallas ilustradas, tiempos y posponer (PR #19) | Módulo de notificaciones y recordatorio diario (PR #15) |
| Avisos en la web | — | — | Banner, sonido y vibración (WebNotificationBanner) |
| Barra inferior y botón | — | BottomNav con botón + (`515dc82`, PR #11) | Animación y háptica del botón (PR #16) |

Después de «La tarea» se pasa directamente a la firma del compromiso, sin seleccionar evidencia.

## Calendario del dispositivo — Issue #45

En «La tarea», la descripción y «Añadir al calendario» son opcionales y no añaden un paso.
Al activar la opción se solicita acceso al calendario y se muestran únicamente calendarios de
eventos que permiten escritura. Se necesita acceso completo en iOS para elegir el calendario y
actualizar o eliminar eventos; no se solicitan permisos de recordatorios del sistema.

El evento usa el título y la descripción, y reserva los 30 minutos que terminan en la fecha y hora
límite local de la tarea. No añade alarmas: los avisos de Ya Pues mantienen su flujo actual.
La vinculación es de Ya Pues hacia el calendario; los cambios hechos directamente en la app de
calendario no editan la tarea.

Al editar una tarea se actualiza el mismo evento. También se puede cambiar de calendario o
desactivar la opción para eliminar el evento al guardar. Al eliminar una tarea (incluidas las
completadas que se archivan) se elimina su evento y se conserva el historial de completaciones.

La tarea se guarda antes de sincronizar. Si se revocan los permisos o falla el proveedor, los
cambios quedan pendientes, se muestra un aviso en Inicio y se puede reintentar. También se
reintentan al iniciar sesión y al volver a la app. Las eliminaciones pendientes conservan un
registro oculto hasta retirar el evento. Un identificador de tarea en las notas permite recuperar
una creación interrumpida sin duplicarla. Los vínculos pertenecen al almacenamiento local de esta
instalación y respetan el usuario de cada tarea.

En web la opción aparece desactivada con una explicación; crear, editar y eliminar tareas sigue
disponible. Para verificar permisos y eventos reales hay que probar en dispositivos Android e iOS
con una compilación que incluya el nuevo módulo nativo. Un OTA no agrega el módulo por sí solo.

Validación automatizada:

```sh
npx expo lint
npx tsc --noEmit
npm run test:calendar
```

Revisión en dispositivo: crear con y sin vínculo; permitir/rechazar permisos; elegir entre varios
calendarios; editar título, descripción y plazo; cambiar de calendario; desactivar el vínculo;
eliminar tareas pendientes y completadas; revocar permisos, editar o eliminar, volver a otorgarlos
y reabrir la app. Confirmar que solo queda un evento por tarea y que los avisos,
firma y racha conservan su comportamiento.
