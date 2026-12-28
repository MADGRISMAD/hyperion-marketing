# Diseño: el lugar donde se trabaja

La fotografía manda. El rosa es la mirada de Hyperion; el color real es el mundo del cliente. Todo vive en `src/app/globals.css`.

- **Portada:** operación industrial teñida de rosa. El cursor recorta una ventana con el color real; sin cursor, la ventana se pasea sola. No se enseña ningún producto ahí: el mensaje es para empresas medianas.
- **Proyectos:** dos secciones, primero los vendidos (Faro, Camión TJ, Yemo, Vale la vuelta) y luego los propios; se separan con `vendido` en `src/lib/productos.js`. Cada uno a pantalla completa en el lugar donde se usa, con un índice fijo por sección. Se cubren con `position: sticky`; `Escenas` solo marca el índice y cuida el teclado.
- **Capturas:** la imagen principal de cada producto es siempre su landing; el celular enseña el sistema por dentro. Camión TJ no tiene landing: usa sus pantallas. Yemo es un sitio web: el celular enseña sus servicios. Se puede abrir en `/yemo`: copia estática de su repo (`paths: { base: "/yemo", relative: false }`), sin indexar.
- **Cotización:** las opciones contestan el título; al elegir una cambian la foto y el ejemplo. Los campos son líneas sobre rosa.
- **Pie:** contacto en grande y «hyperion.» con las letras como ventanas a Tijuana.
- **Color:** rosa `#ff3d7f`, tinta `#141414`, blanco y rosa claro `#ffd3e1`. Sobre rosa va tinta. Para texto pequeño rosa sobre blanco, `#c40f52`.
- **Fotos teñidas:** archivos `*-rosa.webp`, escala de grises multiplicada por el rosa. Encabezan los servicios.
- **Letra:** Rethink Sans, 400 a 800, titulares muy grandes. **Botones:** radio de 6 px, sin sombra.
- **No:** cifras, clientes o testimonios inventados, íconos de relleno, letreros sobre los títulos, secciones numeradas ni tarjetas.

## Fotos

Uso libre (CC0): rawpixel (fundición, almacén, archivo, servidores) y StockSnap (Michael Browning, Alex Robert, Robin Vanden Berghe, Startup Stock Photos, Émile Perron). Tienda, clínica, Tijuana y secuoyas ya estaban en el sitio. Mercado: Queen Asali, Wikimedia Commons (CC0). Techo viene del repo de Yemo (foto de archivo). Son ambientación, no clientes.
