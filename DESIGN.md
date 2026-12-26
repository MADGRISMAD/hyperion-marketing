# Diseño: «La letra»

La tipografía es la imagen. Dos líneas gigantes («A la / medida.») se separan con el scroll y el software de en medio llena la ventana. Todo vive en `src/app/globals.css`.

- **Color:** blanco, rosa `#ff3d7f`, tinta `#141414` y rosa claro `#ffd3e1`. El color ocupa secciones completas. El rosa sobre blanco es solo para letra grande; en texto pequeño se usa tinta o `#c40f52`. Sobre rosa siempre va tinta, nunca blanco.
- **Letra:** Rethink Sans, una sola familia (400 a 800). Titulares a 800, muy grandes y apretados.
- **Forma:** botones rectos con radio de 6 px. Sin tarjetas, sombras, íconos de relleno, letreros sobre los títulos ni secciones numeradas.
- **Imágenes:** pantallas reales de los productos. Nada de cifras, clientes ni testimonios inventados.
- **Movimiento:** `Track` publica el avance del scroll en `--p` y el CSS hace el resto. En celular y con movimiento reducido no se fija nada: la fila de proyectos se desliza con el dedo.
- **Acción principal:** «Pedir cotización», siempre en la barra. Marco común: `components/site/Shell.jsx`.
