# Landing LIF Responsive — v23

Versión ajustada para despliegue estático en AWS (S3/CloudFront).

## Cambios incluidos
- Nuevas pistas:
  1. Algo conocido viene más fresco que nunca.
  2. Una nota suave y frutal está por cambiar la rutina.
  3. Lo refrescante se pone tropical y muy a tu manera.
- Botón de inicio movido dentro del área de juego.
- Área de juego ampliada para recuperar una presencia más cercana a la versión anterior.
- Cambio de vaso/taza por un pichel dentro del juego.
- Copy de "reveal" actualizado a mensajes sobre lo nuevo que está por traer LIF.
- En reto social: "Texto para posteo" y mejora visual/UX del estado de copiado.

## Variante incluida
- Pichel 2 (segunda referencia cargada por el usuario).

## Estructura
- index.html
- styles.css
- game.js
- assets/

## Despliegue rápido en AWS
Subir el contenido completo de esta carpeta a un bucket S3 configurado como sitio estático o servido por CloudFront.


Versión 21: ajuste responsive desktop para que la primera sección entre completa en pantalla, reduciendo alturas internas del tablero/panel sin cambiar la estructura; actualización del texto del premio a “Parlante Inteligente Alexa última generación”.


Versión 22: ajustes aplicados según PPT/PDF del cliente: layout del juego expandido para ocupar mejor el área azul en desktop; copy “PRÓXIMAMENTE...” actualizado; texto de registro reemplazado por “Dejá tus datos...” con énfasis visual en “en exclusiva”; y reposicionamiento de elementos decorativos para que no queden tapados por cuadros de texto o tarjetas.


Versión 23: botón “Copiar resultado y teoría” rediseñado como CTA principal del bloque de reto, con fondo lima, borde sólido, sombra de profundidad, ícono de copiado y estado visual diferenciado al copiar.


Versión 25:
- Corrección específica mobile/tablet para que el layout del juego se ajuste al 100% del ancho disponible y no se corte en iPhone.
- Reestructura responsive estable sin depender de `display: contents` para evitar fallos de render en iOS/Safari.
- Área de juego más alta y controlada en móviles.
- Carrusel de paquetes LIF separado visualmente del juego y visible dentro del flujo responsive.
- Botón superior inicial actualizado a “Iniciar juego”; cambia a “Intentar de nuevo” después de iniciar/jugar.
- Ajuste de líneas decorativas en las tarjetas de pistas para que no tapen texto en móvil.
- Popup ajustado para abrir centrado, con margen alrededor y contenido visible.
- Footer mobile rediseñado con botones de contacto más claros; desktop se mantiene igual.
