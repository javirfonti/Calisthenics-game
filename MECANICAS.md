# Bar Rush 3D

Juego incremental de calistenia para navegador. La raíz del proyecto contiene el juego completo, con módulos ES, fuentes locales y gráficos dibujados en Canvas. Se sirve por HTTP o HTTPS, sin proceso de compilación. El guardado depende del navegador y del origen web.

## Cómo jugar

Recorre el parque con WASD. Pulsa M para ver el plano y E junto al ejercicio para seleccionarlo. Una vez en la estación, pulsa Entrenar, toca el escenario o usa la barra espaciadora. Puedes mantener la pulsación o activar Serie con la pestaña visible. En Skills, el botón de información muestra qué atributo limita la ejecución y permite seleccionar un ejercicio adecuado. Usa la fuerza general (FG) para comprar equipo o contratar entrenadores. Cada uno de los otros atributos tiene saldo y árbol propios.

En Ajustes puedes consultar las reglas, cambiar de zona o abrir Modo clásico. La versión original conserva su propia partida en `bar-rush.es.game.v1`. La ampliación empieza desde cero en `bar-rush.es.game.v2`. La antigua moneda única no se convierte en los seis atributos. De este modo, la progresión y las marcas de la carrera nueva tienen el mismo punto de partida para todos.

## Módulos

- `partidas.html`, `partidas.css`, `partidas.js` y `transferencia.js` gestionan copias locales, importaciones y recuperación de la copia previa.
- `data.js` contiene el catálogo, los requisitos, los límites y los efectos de cada rama.
- `engine.js` calcula producción, descansos, experiencia, compras, retos, marcas y prestigio. No necesita el DOM.
- `storage.js` valida el guardado, recupera su copia de seguridad y aplica el tiempo de ausencia. `app.js` conecta los controles y coordina las actualizaciones.
- `panels.js` representa menús y diálogos. `player.js`, `icons.js` y `pixel.js` conservan las miniaturas y los iconos originales.
- `mundo/recorrido.js` define las estaciones de los dos modos, los bordes, las colisiones y el radio de interacción de 2,19 m. Las coordenadas opcionales del paseo viajan con el guardado. `mundo/paseo.js` conecta el teclado, los controles táctiles, los rótulos y el mapa.
- `mundo/escena.js` coordina las cámaras y los fotogramas. `mundo/atleta.js` y `mundo/posturas.js` construyen y animan al atleta con un esqueleto articulado. Las posiciones de manos y aparatos comparten medidas.
- `mundo/entorno.js` modela las instalaciones del parque, el gimnasio, el centro de alto rendimiento y la arena. `mundo/cielo.js` dibuja el cielo panorámico y `mundo/vista.css` adapta la interfaz.
- `mundo/geometria.js` y `mundo/render.js` proyectan las mallas con WebGL o con un búfer de profundidad por software. El programa puede reducir la resolución interna para mantener la fluidez en equipos sin aceleración.
- `races.js` y `mundo/pista.js` dibujan las carreras. La cámara comprime la separación visual entre los corredores para que los cuatro quepan en pantalla. El motor calcula por separado las distancias, los tiempos y la clasificación.
- `herramientas/portatil.mjs` genera `JUGAR.html` desde el mismo código fuente, sin paquetes de terceros.
- `records.js` separa el historial local de la futura consulta de clasificaciones validadas.

## Decisiones de equilibrio

1. **Experiencia.** Los puntos de los cinco atributos entrenables generan un 10 % adicional de FG de base. La experiencia de actividad es 1,2 veces la suma de esos cinco atributos. La FG derivada queda fuera de esta suma para evitar contar dos veces la misma producción. Los entrenadores otorgan puntos y FG. La XP procede del ejercicio activo, las skills y las recompensas. Así, al volver de una ausencia larga, el jugador conserva el ritmo de desbloqueo por nivel.
2. **Repeticiones.** Un intento tiene su propio periodo de 0,91 a 2,40 segundos. Los toques rápidos pueden anticipar una repetición. Se conserva el combo clásico, que ahora multiplica solo la FG de repeticiones hasta ×5. Las zancadas llegan al nivel 6 y las dominadas explosivas al 8. Los fondos en anillas cuentan como fondos y requieren comprar las anillas. Dan 3 de empuje y 0,83 de técnica base en 1,96 s, frente a los 3 y 0,32 en 1,64 s del ejercicio normal.
3. **Habilidades.** El nivel abre cada habilidad. Los cocientes de los totales determinan su duración al inicio. Hay cuatro repartos originales que omiten un atributo exigido. Se transfieren 0,25 puntos/s de tirón a core en Muscle-up, de tirón a empuje en Front Lever y One Arm Pull-up y de empuje a tirón en Full Planche. Se conservan las sumas base y el bonus de ejecución completa se reparte por igual entre los atributos necesarios. Se puede detener una serie antes de tiempo y conservar los segundos enteros. Al finalizar hay una espera de 2 a 5,9 segundos, reducible con Fluidez, para evitar que las ejecuciones muy breves multipliquen el bonus indefinidamente.
4. **Mejoras.** Los diez niveles aumentan la potencia de los ejercicios del atributo. Las skills mejoran mediante dominio, especializaciones, equipo y prestigio. La mejora de FG se aplica también a la producción automática. Los precios se calculan sobre la base sin redondear cada paso intermedio. Se aplica el techo al resultado, con una tolerancia mínima de coma flotante. En la tabla que parte de 25, los niveles 6, 7 y 8 cuestan 473, 851 y 1531. Se usa 1,8 para las mejoras y 1,7 para los entrenadores.
5. **Entrenadores.** Los cinco especialistas tienen seis niveles y el profesional tres. Cada nivel del profesional da dos unidades de cada atributo, incluidas dos de FG directa, más la FG derivada del resto. Con 2, 4 y 6 contratos distintos se gana un 5 % acumulable en cada tramo.
6. **Tiempo y persistencia.** La medianoche de Madrid renueva tareas y modificador. El juego usa tiempo monotónico en la sesión y la fecha HTTP del propio sitio para medir ausencias entre sesiones. El reloj local no acredita intervalos entre sesiones. Si esa fecha falta, se usa el intervalo monotónico conocido de la pestaña o quedan pendientes las ganancias entre aperturas. Se aplica al periodo ausente el estado del día de salida, con un máximo de 8 horas al 50 % o al 60 % con Constancia. La recuperación muscular se aplica durante toda la ausencia. Se guarda cada 1,8 s, al cambiar de pestaña y al realizar compras. Se mantiene una segunda copia local.
7. **Prestigio.** El número de PE se calcula con el total de FG de la carrera a pesar de las compras. Se conservan las marcas, el dominio, las estadísticas históricas, los logros, las diarias, los PE y sus mejoras. El juego admite llegar a la Full Planche sin renacer.
8. **Competiciones.** Las carreras tienen tres rivales simulados, impulsos de ritmo y una tabla de cinco mejores tiempos por distancia. Hay un evento diario, una copa semanal y dos circuitos por tiempo. Los cambios de ejercicio en los circuitos necesitan intervención del jugador. Las zonas se abren al nivel 1, 8, 15 y 25. Una vez desbloqueada una actividad, se puede practicar en cualquier escenario con el mismo rendimiento.

## Verificación reproducible

Con Node.js 24 o posterior, ejecuta `node --test tests/*.test.mjs` y `node tests/play.mjs`. La segunda orden imprime la simulación de los siete estados diarios y cuatro estrategias. La primera comprueba además umbrales, saldos, costes máximos, recompensas, dominio, reloj, recuperación, guardado, competiciones y prestigio.

La simulación utiliza el motor de la partida real, comenzando sin puntos ni mejoras. La estrategia mixta hace los objetivos iniciales, alterna músculos en series de 14, usa skills en parte de las series, revisa compras y misiones a intervalos de unos 19 segundos y dedica un 9 % del tiempo a pausas. La simulación comprueba que en el primer momento disponible se puede iniciar la Full Planche y completar al menos un segundo. Las cifras dependen de la estrategia y el estado diario.

| Hito | Objetivo | Estado normal |
| --- | --- | --- |
| Fondos | 1–2 min | 1 min 18 s |
| Dominadas | 2–3 min | 2 min 03 s |
| L-sit | 3–5 min | 4 min 27 s |
| Handstand | Sin objetivo fijado | 7 min 28 s |
| Muscle-up | 8–12 min | 10 min 24 s |
| Front Lever | 15–20 min | 18 min 57 s |
| Human Flag | 25–35 min | 29 min 55 s |
| One Arm Pull-up | 40–55 min | 43 min |
| Full Planche disponible | 60–90 min | 75 min 26 s |
| Primera Full Planche mantenida 1 s | 60–90 min | 75 min 27 s |

El primer segundo de Full Planche se completa entre 62 min 25 s y 89 min 34 s con la estrategia mixta en los siete estados diarios. Estos resultados describen simulaciones y pueden variar en una partida real.

## Clasificación futura

La partida está bajo control local. Las carreras y las mejores marcas son personales. No se publica ni se transmite la partida. El adaptador `ServerRankings` define diez categorías y recibe un proveedor con `finishSession` y `validatedStandings`. Cuando exista un servicio de competición, el servidor tendrá que autenticar la sesión, registrar y verificar las acciones, reconstruir los resultados con su propio reloj y aplicar las reglas de la temporada. El filtro del cliente es solo una comprobación de presentación. Los saldos de localStorage no constituyen una prueba de una marca.
