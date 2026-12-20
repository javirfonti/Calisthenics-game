# Bar Rush 3D · Calistenia

Descomprime el ZIP y abre **JUGAR.html** con doble clic. Está todo en español. Para publicar el juego en GitHub Pages, usa **index.html** como portada y conserva las carpetas del proyecto. El juego no requiere registro, instalaciones ni servicios externos.

## Tu primera vuelta por el parque

Empiezas delante de las flexiones. Pulsa **E** para elegirlas, mantén **Espacio** para encadenar repeticiones y vuelve a pulsar **E** para levantarte. Con la cámara inicial, mantén **D** alrededor de un segundo para llegar a las sentadillas. Cuando aparezca su nombre, pulsa **E**. Las dominadas quedan delante de la colchoneta inicial y se desbloquean en el nivel 4.

| Control | Acción |
| --- | --- |
| W, A, S, D | Avanzar, ir a la izquierda, retroceder o ir a la derecha respecto a la cámara |
| Mayús + movimiento | Correr |
| E | Elegir el ejercicio más cercano o dejar el aparato |
| Espacio | Entrenar, ejecutar una habilidad o dar un impulso en carrera |
| M | Abrir o cerrar el plano con las 16 estaciones y sus requisitos |
| Esc | Cerrar el plano o salir del ejercicio |
| Arrastrar y usar la rueda | Girar la cámara y cambiar la distancia |
| Botón del cubo | Acercar, alejar, girar por pasos o recuperar la vista inicial |

En móvil, mantén pulsadas las flechas, toca el nombre del ejercicio cuando estés cerca y pulsa **Entrenar**. Desliza un dedo para rotar la cámara y usa dos para cambiar la distancia. Toca el minimapa para ampliarlo. La flecha de salida te devuelve al paseo.

El candado indica qué nivel o equipo necesitas. Algunas habilidades requieren también mínimos de atributos. Puedes ir directamente a las estaciones disponibles desde **Ejercicios** o **Skills**. La opción **Serie** permite repetir mientras la pestaña está visible. Para dejar un circuito en curso utiliza **Salir**.

En **Ajustes → Modo clásico** hay otro recorrido con sus siete ejercicios y su propia partida.

## Publicar en GitHub Pages

1. Descomprime el ZIP en tu equipo. Abre la carpeta en la que aparece `index.html`.
2. Crea un repositorio público, por ejemplo `bar-rush-3d`, en tu cuenta de GitHub.
3. En **Add file → Upload files**, arrastra el contenido de la carpeta, incluidos los subdirectorios. Guarda los cambios en la rama `main`. Comprueba que `index.html` está en la raíz del repositorio, junto a `app.js` y las carpetas `mundo`, `clasico` y `fonts`. Si has subido solo el archivo ZIP, extráelo y sube los archivos del interior.
4. En **Settings → Pages**, elige **Deploy from a branch**. Selecciona la rama `main`, la carpeta `/ (root)` y pulsa **Save**.
5. Cuando aparezca **Visit site**, abre el enlace que ofrece GitHub. Para un repositorio llamado `bar-rush-3d`, normalmente tendrá la forma `https://TU-USUARIO.github.io/bar-rush-3d/`.

El archivo vacío `.nojekyll` permite servir los archivos como contenido estático. Las rutas relativas mantienen el juego operativo dentro de la carpeta de un repositorio. La carpeta `tests` contiene las pruebas y solo se usa durante el desarrollo.

[Guía de GitHub Pages sobre la rama y la carpeta de publicación](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Llevar tu progreso a otra web

Esta versión lee las partidas de Bar Rush 2D. Un guardado sin coordenadas sitúa al jugador en la entrada y conserva sus avances. El navegador guarda una partida para cada modo mediante `localStorage`. El progreso está vinculado al navegador, al perfil y al dominio. Un visitante nuevo empieza desde cero. Para trasladar tu partida de la web anterior, sigue [la guía para copiar el guardado](COPIAR-PARTIDA.txt). La página de destino tiene las mismas instrucciones en **Ajustes → Exportar o importar partida → Pegar el guardado en texto**.

Si tienes otra versión de Bar Rush en la misma dirección de GitHub Pages, ambas pueden compartir las claves de guardado aunque las carpetas sean distintas. Haz primero una copia y evita abrir las dos versiones a la vez. Guarda tus archivos de progreso JSON fuera de la carpeta pública del proyecto. Cada copia conserva la fecha guardada para calcular la producción durante la ausencia. El reloj se obtiene del propio servidor que entrega el icono del juego. Si falta su cabecera de fecha, el juego sigue funcionando y deja pendiente la acreditación de las ausencias entre sesiones.

## Probar la web antes de subirla

**JUGAR.html** contiene el juego, el modo clásico, la gestión de partidas y las fuentes. Se puede abrir sin conexión en un navegador moderno. El almacenamiento de archivos locales depende del navegador y de la ruta del archivo. Exporta la partida antes de mover el archivo o cambiar de navegador. El modo principal solo acredita ganancias entre sesiones cuando dispone de la hora de un servidor.

Para probar los módulos originales de GitHub Pages con la hora de servidor, puedes servir esta carpeta por HTTP. En Windows, si tienes Python instalado, abre una terminal en la carpeta descomprimida y ejecuta lo siguiente.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

En macOS o Linux puedes usar `python3` en lugar de `py`. Abre [el servidor local](http://127.0.0.1:8000/) y pulsa Ctrl+C en la terminal para detenerlo. Para jugar en la web publicada solo necesitas el navegador.

## Código y pruebas

El código fuente se entrega directamente en los archivos HTML, CSS y JavaScript. La carpeta `mundo` contiene el mapa, el modelo del atleta, las animaciones y el motor 3D. El directorio `clasico` mantiene las reglas de la primera versión. Si modificas el código, ejecuta `node herramientas/portatil.mjs` para regenerar la copia portátil. Esta operación es opcional para publicar en Pages. En [MECANICAS.md](MECANICAS.md) se explican el motor, las decisiones de equilibrio y las simulaciones.

Con Node.js 24 puedes comprobar los cálculos, las compras, los récords, el prestigio, el traslado de partidas y las simulaciones desde cero con estos comandos.

```sh
node --test tests/*.test.mjs
node tests/play.mjs
```

