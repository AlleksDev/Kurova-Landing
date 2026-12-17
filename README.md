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

| Archivo | Responsabilidad |
| --- | --- |
| `index.html` | Texto comercial, navegación por anclas, gráfico con alternativa textual y preguntas frecuentes |
| `style.css` | Manrope y Barlow Condensed locales, cabecera fija, foco, contraste y adaptación móvil |
| `wind.js` | Viento del cabello y aura ascendente con WebGL 2. Si el navegador carece de soporte, se conserva la ilustración original |
| `aura.js` | Rayos de la portada, pausa y preferencia de movimiento reducido |
| `examples.js` | Comparación de sesiones y distribución semanal con datos ilustrativos |
| `main.js` | Iconos Lucide y menú accesible con cierre por Escape |
| `kurova.webp` y `marca.svg` | Ilustración de portada y símbolo de Kurova |

Al cambiar la altura de la barra, ajusta `--header-height` para mantener visibles los destinos de navegación. Conserva el anclaje superior de la ilustración y revisa el encuadre a 320, 390, 768, 1440 y 1920 px. Comprueba también el menú en horizontal, el enlace para saltar al contenido, Tab, Escape, la apertura de preguntas con Enter y la preferencia de movimiento reducido.

El [plan de implementación en Rust](PLAN-RUST.md) describe el trabajo futuro de la app móvil y la API.
