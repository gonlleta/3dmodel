# Modelos 3D (.glb) con compresión Draco

Colocá en esta carpeta tus modelos optimizados con Draco:

- `grua.glb` — Grúa torre ubicada junto al edificio (se escala y apoya automáticamente al suelo, y gira suavemente con el scroll).
- `camion.glb` — Camión de obra que llega por la vía de acceso frontal durante la sección Hero.

Mientras alguno de estos archivos no esté presente en `/public/models/`, la escena renderiza automáticamente una silueta arquitectónica procedural equivalente sin errores.
Los decodificadores Draco locales se sirven desde `/public/draco/`.
