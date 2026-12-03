<p align="center">
  <a href="https://laotraferreterias-bit.github.io/LaOtraFerreterias/">
    <img src="imagenes/readme-banner.png" width="1200" alt="La Otra Ferreterías. Catálogo digital para encontrar productos y cotizar por WhatsApp.">
  </a>
</p>

<h1 align="center">La Otra Ferreterías</h1>

<p align="center">
  <a href="https://laotraferreterias-bit.github.io/LaOtraFerreterias/"><strong>Abrir catálogo ↗</strong></a>
  &nbsp;·&nbsp;
  <a href="#cómo-cotizar">Cómo cotizar</a>
  &nbsp;·&nbsp;
  <a href="#mantenimiento-del-catálogo">Mantenimiento</a>
</p>

## Cómo cotizar

1. **Encuentra el producto.** Busca por nombre o código, o explora las categorías y subcategorías. Puedes escribir palabras separadas como `abrazadera pvc`, usar coincidencias parciales y omitir las tildes.
2. **Arma tu lista.** Elige la medida y la unidad cuando el producto ofrezca opciones. Al seleccionar otra medida, la tarjeta muestra el código y la imagen de esa variante.
3. **Envía tu solicitud.** Abre el carrito de cotización, ajusta las cantidades, selecciona una sucursal y pulsa **Solicitar Cotización** para abrir el mensaje en WhatsApp. La compra se coordina con la sucursal.

En pantallas pequeñas, las categorías se abren desde el botón **Filtros**. El catálogo muestra hasta 40 tarjetas por página y también incluye un directorio de sucursales en Tenosique, Balancán y Palenque.

## Mantenimiento del catálogo

El sitio usa HTML, CSS y JavaScript. Los productos se cargan desde un archivo JSON que también alimenta las categorías y subcategorías.

| Archivo | Para qué sirve |
| --- | --- |
| [`index.html`](index.html) | Estructura del catálogo, selector de sucursales y directorio. |
| [`css/estilos.css`](css/estilos.css) | Estilos y diseño adaptable a distintas pantallas. |
| [`js/app.js`](js/app.js) | Búsqueda, filtros, variantes, paginación y cotización. |
| [`data/productos.json`](data/productos.json) | Fichas de producto, medidas, códigos y rutas de imágenes. |

### Actualizar un producto

- Edita su ficha en `data/productos.json`. Los campos principales son `codigo`, `nombre`, `medida`, `unidad`, `unidad2`, `categoria`, `subcategoria` e `imagen`. Usa `unidad2` cuando exista una unidad alternativa.
- Si varias fichas tienen el mismo `nombre` y cada una tiene una `medida`, el catálogo las agrupa en una tarjeta con selector. Cada medida conserva su propio código y ruta de imagen.
- Usa `informacion` o los campos `complemento0` a `complemento4` para agregar detalles a la ficha. Busca el código `7224` en el catálogo para ver un ejemplo.

### Probar en local

Desde la raíz del repositorio, inicia un servidor con Python 3 para que el navegador pueda cargar el JSON.

```bash
python -m http.server 8000
```

Abre [localhost:8000](http://localhost:8000) y busca el producto por su código para revisar su ficha.

---

<p align="center">
  <a href="https://www.facebook.com/laotra.ferreterias.7">Facebook</a>
  &nbsp;·&nbsp;
  <a href="https://www.instagram.com/laotraferreterias/">Instagram</a>
</p>
