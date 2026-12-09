# STRATA CORE — Protocolo de Estabilización

Juego original de puzle gravitacional y estrategia espacial desarrollado con **HTML5, CSS3 y JavaScript puro** (sin dependencias externas).

## Historia
Año **2184**. Eres el ingeniero de estabilización a bordo de la estación orbital **Aethelgard**. Una anomalía cuántica está precipitando módulos cristalizados de materia hacia la cámara de contención del reactor subterráneo **Strata Core**.

Tu objetivo es ensamblar los módulos en capas horizontales completas para comprimirlos en energía pura, avanzar por los **6 sectores narrativos** guiado por la **IA V.E.R.A.** y desbloquear todos los registros de la bitácora de la estación.

## Piezas Originales (Polimódulos de 1, 2, 3 y 5 nodos)
El juego utiliza un tablero de **12 × 20** y un conjunto completamente original de **8 módulos** (sin ninguna pieza clásica de 4 bloques):

| Módulo | Tamaño | Descripción |
|---|---|---|
| **Núcleo** | 1 nodo | Cristal estabilizador para sellar huecos críticos |
| **Puente** | 2 nodos | Conector binario |
| **Viga** | 3 nodos | Barra recta de contención |
| **Escuadra** | 3 nodos | Ángulo estructural |
| **Colector** | 5 nodos | Forma de copa (U) |
| **Resonador** | 5 nodos | Cruz simétrica (X) |
| **Sísmico** | 5 nodos | Escalón diagonal (W) |
| **Blindado** | 5 nodos | Corona asimétrica (P) |

## Mecánicas Principales y Extras
- **Nodos de Energía**: algunos bloques aparecen energizados con brillo dorado; limpiarlos otorga puntos extra y acelera la carga del Pulso.
- **Pulso Estabilizador (`E`)**: al alcanzar el 100% de carga, purga las **2 filas inferiores** del reactor con bonificación de puntos.
- **Cámara de Reserva (`C` / `Shift`)**: guarda un módulo para intercambiarlo en el momento táctico ideal.
- **Sistema de Combos**: encadenar capas consecutivas multiplica la puntuación y la recarga del Pulso.
- **Proyección Fantasma (*Ghost Piece*)**: previsualiza el punto exacto de aterrizaje.
- **Bolsa Equilibrada (*Bag Randomizer*)**: garantiza una rotación justa de los 8 módulos.
- **Lock Delay**: breve tiempo de gracia al tocar el fondo para ajustar o rotar antes de fijar la pieza.
- **Récord y Bitácora persistentes**: progreso guardado automáticamente en `localStorage`.
- **Audio híbrido con silencio (`M`)**: efectos WAV (Mixkit) combinados con micro-efectos sintetizados en Web Audio API.
- **Diseño Responsive**: incluye controles táctiles en pantallas pequeñas y dispositivos móviles.

## Controles
- **← / →** (o `A` / `D`): Mover horizontalmente
- **↑ / `X` / `W`**: Rotar módulo (con *wall kick* y *floor kick*)
- **↓** (o `S`): Caída suave (`+1` punto por fila)
- **Espacio**: Caída total (`+2` puntos por fila)
- **`C` / `Shift`**: Cámara de Reserva (*Hold*)
- **`E`**: Activar Pulso Estabilizador (al 100%)
- **`P`**: Pausar / Reanudar
- **`M`**: Silenciar / Activar audio
- **`Enter`**: Iniciar / Reiniciar partida

## Cómo Jugar
No requiere instalación ni compilación. Abre [index.html](index.html) directamente en cualquier navegador moderno.
