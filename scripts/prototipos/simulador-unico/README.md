# Prueba: un solo simulador con selector de operación

Una página para todas las operaciones, con la planta en 3D en el centro. Funciona la destilación por lotes; las demás pestañas abren el simulador de hoy. No está en `public/`: es una prueba para decidir.

- `node armar.mjs CARPETA` junta todo en una carpeta que se sirve sola (`python3 -m http.server -d CARPETA`). El modelo y la declaración salen del Explorador de destilación por lotes, sin copiarlos aquí.
- `simulador.js`: la interfaz. No sabe de ninguna operación: pinta lo que declara cada módulo.
- `piezas3d.js`: las piezas que comparten las plantas (tubería con su flujo, bridas, válvulas, carátulas, recipientes, burbujas) y el visor.
- `lotes.js` y `planta-lotes.js`: lo propio de la operación, su recorrido en el tiempo y su planta.

Para otra operación: su planta con las piezas de `piezas3d.js` y un módulo como `lotes.js`, que toma del explorador de hoy el modelo, los controles, los casos, las predicciones, las gráficas y los pasos del cálculo.
