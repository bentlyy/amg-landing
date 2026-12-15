# Architectural Glass V2

Ejecutar `npm run dev` desde landing y abrir http://localhost:3000.

Cambios: cuatro HTML publicos y assets/architectural.css compartido. Los cristales se recortan a bandas laterales independientes del contenido; los marcos y espacios se ajustan por seccion. Privacidad, servidor, scripts, enlaces y despliegue se conservan. No se incluye historial .git ni ZIP redundante.

Validacion: Chromium con CSS local incorporado y fuentes externas bloqueadas, anchos 1425 y 390 sin desbordamiento horizontal en las cuatro paginas. No se verificaron fuentes remotas, backend ni despliegue.

## Refinamiento Smoked Glass
Paneles principales de 24 px (18 px en movil), tarjetas de 16 px (14 px en movil), cristales rectos. Reflejos difusos integrados en cada cristal, sin franjas diagonales recortadas; sombras multicapa suaves y desvanecimiento lateral. Se conserva la cuadricula refractada y la navegacion original.

## Silver Smoke
- Fondo gris humo #777b7e, iluminacion ambiental neutra y cristal #454b50.
- Cuatro variantes de reflejo estatico por posicion; refraccion original intacta.
- Elevacion de tarjetas 2 px, botones 220 ms, titulos 420 ms con desplazamiento 4 px, navbar mas opaco al scroll.
- Respeta prefers-reduced-motion. Sin cambios de contenido, rutas o despliegue.

## Ajuste de espacio exterior
Se amplia exclusivamente el marco decorativo absoluto: hasta 32 px adicionales por lado en escritorio, con limites adaptables al viewport. No se modifica el ancho de arch-content ni su posicion, padding o distribucion. El marco se superpone a los cristales en el espacio ampliado para evitar cruces visuales. En movil se conservan 4 px de margen exterior. No se modifica la logica ni el contenido.

## Ritmo visual
Paneles de anchuras variables por tipo de seccion; contenido ajustado con margen interior consistente. El selector de sistemas queda separado del panel de detalle para evitar el corte de la superficie.

## Continuous glass
Global decorative layer, variable pane sizes and reflections, continuous grid and section seams. Responsive recalculation on layout and tab changes.
