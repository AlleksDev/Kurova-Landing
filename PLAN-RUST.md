# Kurova · Plan de implementación móvil y API

**Propuesta para Android e iOS.** La primera entrega debe permitir abrir la app en modo avión, crear una rutina, registrar series y recuperar la sesión tras cerrar el proceso. La búsqueda de lugares y el respaldo se conectan a la red bajo demanda. La landing conserva su ciclo de publicación independiente.

## Decisiones de arquitectura

| Área | Elección y motivo |
| --- | --- |
| Interfaz móvil | [Tauri 2 y Leptos](https://v2.tauri.app/start/frontend/leptos/) con Trunk y Rust compilado a WebAssembly en la WebView. HTML semántico y CSS para adaptar los controles a pantallas, texto ampliado y lectores de pantalla. El coste del puente y el arranque se miden en dispositivos físicos. |
| Núcleo móvil | Rust nativo con [rusqlite](https://docs.rs/rusqlite/latest/rusqlite/), SQLite cifrada con SQLCipher y un ejecutor de escrituras fuera del hilo de interfaz. Exponer comandos de dominio tipados como registrar serie y finalizar sesión. Agrupar las lecturas de cada pantalla en una llamada. |
| Plataforma | Usar [plugins móviles de Tauri](https://v2.tauri.app/develop/plugins/develop-mobile/) para ubicación, almacenamiento de claves, notificaciones y mapas. Reservar adaptadores Kotlin y Swift para funciones del sistema que el ecosistema Rust no cubra. Validar Android desde Windows e iOS con macOS y Xcode según los [requisitos de Tauri](https://v2.tauri.app/start/prerequisites/). |
| Servicio | [Axum](https://docs.rs/axum/latest/axum/) sobre Tokio, Tower para límites y trazas, Serde para contratos y [SQLx](https://docs.rs/sqlx/latest/sqlx/) para consultas y migraciones en PostgreSQL. Un monolito modular con instancias sin estado permite desplegar y escalar réplicas juntas al principio. |
| Directorio | [MapLibre Native](https://maplibre.org/maplibre-native/docs/book/) en una vista de mapa y lista equivalente accesible. PostgreSQL con [PostGIS](https://postgis.net/docs/ST_DWithin.html) resuelve búsquedas por distancia en metros. Seleccionar proveedor de teselas, geocodificación y directorio con licencia para México, atribución, cobertura y permiso de caché antes del piloto. |

### Organización propuesta

Crear un repositorio hermano de Kurova-Landing con un espacio de trabajo Cargo. Publicar móvil y servidor mediante flujos distintos. Mantener las dependencias de plataforma fuera de las reglas compartidas.

```text
apps/mobile/ui         Leptos, navegación y accesibilidad
apps/mobile/src-tauri  comandos, base local, sincronización y plugins
apps/api               Axum, autenticación, módulos HTTP y acceso PostgreSQL
crates/domain          unidades, series, rutinas, planificación y comparaciones
crates/contracts       DTO versionados, errores públicos y compatibilidad
migrations/            sqlite/ y postgres/ con pruebas de actualización
```

```mermaid
flowchart LR
  UI[Leptos] -->|Comandos| Core[Rust nativo]
  Core --> Local[(SQLite cifrada)]
  Core --> OS[Avisos y reloj del sistema]
  Local <--> Sync[Cola y cursor]
  Sync <-->|HTTPS| API[Axum]
  Core -->|Consulta de zona| API
  API --> DB[(PostgreSQL y PostGIS)]
  Core --> Map[Mapa y lista de lugares]
```

## Fases y criterios de salida

| Orden | Trabajo | Prueba para avanzar |
| --- | --- | --- |
| 0 · Viabilidad | Fijar versión de Rust y Cargo.lock. Compilar instalaciones de prueba en ambos sistemas. Integrar SQLite cifrada, aviso local, reloj continuo y una vista de mapa. | En Android de gama media e iPhone, comprobar escritura, suspensión, reanudación, permisos denegados y retorno desde el mapa. Objetivo p95 de toque a confirmación local ≤100 ms con 10 000 series. Si falla, medir primero puente, disco y renderizado por separado. |
| 1 · Bitácora | Catálogo local con alias mexicanos, sustituciones, rutinas manuales, sesión libre, ejercicios por tiempo o repeticiones, descansos, historial y CSV. | Primera sesión en modo avión. Forzar cierre tras registrar, recuperar la serie y verificar que un doble toque no la duplique. Conservar cada variante cuando se cambia de máquina. |
| 2 · Personalización | Generador local de rutinas, registro manual del gimnasio, preferencias por sede, medidas opcionales y tendencias comparables. | Probar equipo limitado, semanas de distinta duración, objetivos distintos y cambios manuales. Permitir omitir o borrar medidas y entrenar sin seleccionar gimnasio. |
| 3 · Cuenta y API | Autenticación opcional, migraciones, respaldo, restauración, sincronización incremental y gestión de conflictos. | Recuperar en segundo dispositivo, simular respuestas perdidas, desconexión prolongada y ediciones concurrentes. Validar aislamiento entre cuentas y borrado. |
| 4 · Mapa y piloto | Incorporar directorio de gimnasios, búsqueda manual por zona, ubicación opcional, lista ordenada y caché autorizada. | Contrastar una muestra de sedes con usuarios en México. Medir cobertura, duplicados y latencia. La búsqueda funciona por colonia con ubicación denegada y los lugares guardados se abren sin señal. |
| 5 · Ampliación | Parques de calistenia, equipo al aire libre y filtros por instalaciones. | Verificar datos y atribuciones por ciudad antes de habilitar la categoría. Reutilizar el directorio y las reglas de equipo. |

## Modelo y reglas

- **Sesiones.** UUID generados localmente. Copiar el plan a `session → session_exercise → workout_set`. Conservar variante, sede, modalidad y equipo. Para una serie confirmada, exigir exactamente uno entre `reps > 0` y `duration_ms > 0`. La carga opcional usa enteros en milésimas, unidad original y modo total, por mano, asistencia o nivel. Separar calentamientos. Indexar historial por propietario, ejercicio, variante y fecha.
- **Relojes.** El cronómetro de trabajo admite iniciar, pausar, reanudar y confirmar. Guardar tiempo acumulado y anclas del tramo activo. Al confirmar se guarda la serie y se inicia el descanso si está habilitado. Usar reloj monotónico que incluya suspensión y vencimiento UTC de respaldo tras reinicio. Persistir cada transición y cancelar avisos obsoletos al omitir, deshacer o finalizar. Recalcular al volver a primer plano. Objetivo de desviación visual ≤1 s en el mismo arranque. Probar por separado la entrega de avisos con permisos y ahorro de batería. [Android](https://developer.android.com/develop/background-work/services/alarms) · [Apple](https://developer.apple.com/documentation/usernotifications/asking-permission-to-use-notifications)
- **Planes.** Entrada de objetivo, experiencia, disponibilidad semanal, minutos por sesión, preferencias y equipo. Filtrar plantillas revisadas por profesionales, distribuir bloques que quepan en el tiempo disponible incluyendo descansos y elegir variantes compatibles. Si faltan opciones, indicar qué restricción impide completar el plan. Mostrar motivo de cada selección, permitir editar y guardar con versión de reglas. Regenerar solo bajo petición y conservar la rutina anterior. Las pruebas de referencia usan entradas fijas y comprueban equipo, tiempo y exclusiones.
- **Lugares.** `place(id, kind, name, point geography(Point,4326), source, external_id, verified_at)` con índice GiST en point y unicidad por fuente e ID externo. `user_place(owner_id, id, place_id?, label, is_primary, equipment)` admite una sede privada escrita a mano. Asociar una sesión a la sede elegida sin publicar la inscripción. Una sede principal activa por usuario mediante índice único parcial.
- **Medidas.** `measurement(id, owner_id, kind, value_scaled, unit, measured_at, timezone)` con índice por propietario, tipo y fecha. Registrar peso y contornos en series independientes. Validar dimensión y valor positivo, conservar unidad original y convertir solo para comparar. Exportación de medidas separada y voluntaria.
- **Progreso.** Mostrar última serie comparable y cambios en repeticiones a misma carga o segundos en la misma variante. Excluir ejercicios sustituidos y niveles de máquinas incompatibles. Recalcular después de corregir o borrar una serie.

## Contrato inicial de la API

| Ruta | Responsabilidad |
| --- | --- |
| GET /v1/catalog?after= | Catálogo y reglas versionadas. Mantener el último paquete compatible si falla la descarga. |
| POST /v1/places/nearby | Zona escrita o coordenadas aproximadas, radio limitado, categoría y cursor. Validar rangos y aplicar ST_DWithin antes de ordenar por distancia e ID. Excluir el cuerpo de las trazas. |
| POST /v1/sync/push | Lotes con op_id, versión base, entidad y cambios. Responder por operación con versión aceptada o conflicto. |
| GET /v1/sync/pull?cursor= | Cambios confirmados de la cuenta, incluidos borrados, paginados por revisión. |
| GET /v1/sync/snapshot | Instantánea con revisión de corte para primer acceso o cursor vencido. |
| DELETE /v1/me | Reautenticar, revocar dispositivos, bloquear reenvíos antiguos y programar purga según la política de retención. |

**Persistencia y concurrencia.** El borrador activo pertenece al teléfono de origen. Al cerrar la sesión, escribir sesión y operación de salida en la misma transacción si la cuenta tiene respaldo. Al activar una cuenta, ofrecer incorporar el historial local. En servidor, autenticar propietario, deduplicar por (owner_id, op_id) y guardar datos, recibo y revisión por cuenta en una transacción. Reintentar fallos temporales con espera exponencial y variación aleatoria. Confirmar cursor local solo al aplicar la página completa.

Fusionar series distintas por ID. Si dos dispositivos corrigen la misma carga, conservar ambas versiones y presentar la elección fuera del entrenamiento. Tratar carga, modo y unidad como una sola edición. Un borrado prevalece y una edición concurrente se puede recuperar como copia. Tras caducar el cursor, conciliar pendientes con la instantánea antes de enviarlos.

## Operación y crecimiento

1. Identidad OIDC con PKCE, credenciales en almacén seguro, TLS y autorización por propietario en cada operación. Limitar comandos de Tauri y orígenes permitidos. Pedir ubicación solo al consultar cercanía. Evitar almacenar trayectorias y excluir coordenadas, medidas y notas de telemetría. Revisar consentimiento, aviso de privacidad, conservación y derechos ARCO antes del piloto en México. [LFPDPPP](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf)
2. En cada cambio ejecutar formato, Clippy, pruebas de dominio, migraciones sobre datos existentes y pruebas de contrato contra PostgreSQL con PostGIS. Probar compatibilidad con la versión móvil anterior. Generar compilaciones Android e iOS en sus entornos. Antes de publicar, revisar TalkBack, VoiceOver, textos ampliados y recuperación ante cierre.
3. Medir latencia p95 por ruta, errores, saturación del pool, edad de la cola y conflictos. Ensayar carga con la distribución prevista del piloto y después al doble. Escalar réplicas de API con límites de conexiones por instancia. Analizar consultas lentas con EXPLAIN antes de incorporar caché. Separar la importación del directorio en un proceso de trabajo cuando afecte los tiempos de respuesta.
4. Aplicar migraciones compatibles por etapas, publicar gradualmente y comprobar restauración desde respaldos cifrados. Bloquear la salida si se pierden series confirmadas, aparecen duplicados por reintento o se cruzan datos de cuentas distintas.
