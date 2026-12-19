# Kurova · Landing

Página comercial en español de México para presentar la bitácora de fuerza Kurova. La app para Android y iPhone está en desarrollo. El gráfico de progreso usa datos ilustrativos y el mapa se describe como función de la app. La página funciona de forma estática, sin solicitar ubicación ni datos de entrenamiento.

## Desarrollo local

Usa Node.js 24 y npm. Desde la carpeta Kurova-Landing, ejecuta

```sh
npm ci
npm run dev
```

Abre la URL que imprime Vite. Cierra el servidor con Ctrl+C antes de iniciar otro en la misma carpeta. Si aparece `vite:command-lock`, revisa la URL y el PID que muestra el mensaje. Puedes usar el servidor activo o cerrarlo en su terminal.

## Compilación y entrega

```sh
npm run build
npm run preview
```

Publica el contenido completo de `dist/` en un alojamiento estático con HTTPS. Vite genera rutas relativas para poder alojar el sitio en un subdirectorio. El comando de vista previa sirve para la revisión local.

## Mantenimiento

La entrada de Vite es `index.html`. Conserva el contenido comercial, las anclas y las preguntas frecuentes en HTML. En `src/main.js` se registran los iconos Lucide y los módulos de interacción.

| Ruta | Responsabilidad |
| --- | --- |
| `src/scripts/theme.js` | Preferencia local de tema, modo del sistema y color del navegador |
| `src/scripts/navigation.js` | Menú móvil, foco y cierre con Escape |
| `src/scripts/progress.js` | Métricas, sesiones de ejemplo y comparación accesible |
| `src/scripts/week.js` | Ejemplos de rutinas de tres a cinco días |
| `src/scripts/choices.js` | Selección con radios nativos e indicador deslizante |
| `src/styles/index.css` | Orden de carga de los estilos |
| `src/styles/tokens.css` y `base.css` | Paleta de Agarre, modos, fuentes, controles y navegación |
| `src/styles/cover.css`, `sections.css`, `benefits.css` y `examples.css` | Portada, contenido y demostraciones |
| `src/assets/` | Firma horizontal e ilustración de Origen en dos resoluciones |

La entrada de 1.65 s anima el radio compartido por el recorte y los anillos de Agarre sobre la misma imagen de Origen. Durante la apertura, el viento y los rayos aumentan de intensidad sin reiniciarse al retirar la máscara. El viento requiere WebGL 2. En móvil se sirve AVIF con respaldo WebP y se reduce la resolución del lienzo de rayos. Con movimiento reducido se muestra directamente la imagen estática. El botón de pausa también permite saltar la entrada. Mantén el titular y la firma fuera de las imágenes. Barlow Condensed 800 cursiva y Manrope variable se sirven localmente desde Fontsource.

## Temas y accesibilidad

El tema sigue al sistema hasta que la persona elige uno con el botón de la cabecera. El inicio de `index.html` lee `kurova-theme` antes de cargar los estilos para evitar un destello al recargar. Si el navegador bloquea el almacenamiento, el cambio sigue funcionando durante la visita. La portada conserva la ilustración original en ambos temas.

Los colores de interfaz viven en `src/styles/tokens.css`. El pie usa `footer.css` y enlaza a secciones de la misma página. La gráfica solo utiliza datos locales. El mensaje de carga dura hasta inicializar el módulo. Una serie sin valores muestra un mensaje y permite elegir otra métrica. Con Tab se llega a los filtros, las flechas cambian la selección y Escape cierra el detalle de una barra.

Antes de entregar, comprueba los enlaces de sección bajo la cabecera, la apertura y cierre del menú a ambos lados de 960 px, la portada a ambos lados de 760 px, el gráfico, las tres frecuencias y las preguntas con teclado. Los ejemplos se reinician al recargar.

El [plan de implementación en Rust](PLAN-RUST.md) describe el trabajo futuro de la app móvil y la API.
