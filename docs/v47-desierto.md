# V47 · El aullido del desierto

La señal de Vilgax lleva al pueblo. Las unidades más fuertes tienen marcas de una pelea anterior. En las dunas se suma un peligro que no se puede derrotar. En la cueva, la última transmisión revela qué perseguían los robots.

| Sector | Tramos | Combates | Oleadas | Robots |
| --- | ---: | ---: | ---: | ---: |
| Pueblo fronterizo | 12 | 6 | 9 | 27 |
| Mar de Dunas | 10 | 6 | 11 | 44 |
| Cueva del Alfa | 6 | 4 | 8 | 32 |

Se mantienen los índices de combate de la V46. Las oleadas tienen hasta tres unidades en el pueblo y cuatro en los otros sectores. El desgaste de las unidades veteranas refleja el rango con el que llegan a la pelea. Herirlas no aumenta su ataque. Los dos primeros sectores terminan con un centinela. La cueva reserva al Alfa para después de la última oleada.

## Mecánicas

- Los gusanos aparecen solo en las dunas. Cada uno fija una posición, muestra un círculo de aviso y puede causar 8 puntos de daño una sola vez a los 0,7 segundos.
- El Alfa comienza con 1600 PV. Rodea al jugador y marca una línea de embestida. Al 62 % de vida incorpora saltos y un aullido direccional. Al 27 % acelera y encadena tres aullidos. Al cambiar de fase se recuperan hasta 12 y 16 PV respectivamente, y hasta 18 puntos de energía por transición. Los descansos permiten contraatacar con un multiplicador de 1,5.
- Al perder se puede reintentar contra el jefe sin repetir las patrullas. Si se cierra el juego tras la caída, vuelve a aparecer la muestra. Recogerla otorga 450 XP y el ADN del lobo en ese espacio. El botón de prueba transforma a Ben y la salida permite volver al selector.
- El selector se abre tras el Rey Eterno. El circo y el desierto pueden completarse en cualquier orden. F1 inicia una sesión de pruebas al saltar, conserva el espacio de origen y bloquea escrituras. Sus recompensas son temporales.

## Compilación y validación

La fuente de esta zona se conserva en `BLITZWOLFER_V46_INSTALLABLE/desierto-blitz`. El script `scripts/embed-campaign.cjs` verifica el inventario de imágenes e incrusta el código de la zona y el panel F1 dentro de la función de campaña, después del menú. Los cinco WebP recuperados del lanzador V46 son las terceras hojas de pueblo, dunas, cueva, robot y Alfa identificadas con el sufijo `-3`.

1. Ejecuta `npm run build:campaign` tras editar los módulos.
2. Ejecuta `npm run test:desert` para la lógica y Chromium. La prueba de navegador usa el selector y los controles reales, acelera las oleadas y aplica daño controlado para comprobar las tres fases, el reintento y la recuperación de la partida.
3. Ejecuta `npm test` antes de `npm run package:campaign`. En el entorno de desarrollo el ZIP queda en `/workspace/outputs`.
4. Ejecuta `npm run test:package`. La prueba del desierto sirve el HTML empaquetado sin modificar, usa entradas reales y partidas de prueba, y rechaza las solicitudes externas.
