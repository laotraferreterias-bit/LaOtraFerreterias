let productos = [];
let productosFiltrados = [];
let productosAgrupados = [];
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
const PRODUCTOS_POR_PAGINA = 40;
let categoriaSeleccionada = "";
let subcategoriaSeleccionada = "";
let paginaActual = 1;
// nica en serio este js lo hice medio a la rápida xddd
// agarra el json de productos y ya
fetch("data/productos.json?v=referencias-restantes-dic")
.then(res => {
    if(!res.ok) throw new Error("No se pudo cargar el catálogo");
    return res.json();
})
.then(data => {

    productos = data;
    const codigosVigentes = new Set(productos.map(producto => String(producto.codigo)));
    const carritoVigente = carrito.filter(item => codigosVigentes.has(String(item.codigo)));
    if(carritoVigente.length !== carrito.length){
        carrito = carritoVigente;
        localStorage.setItem("carrito", JSON.stringify(carrito));
    }
    productosFiltrados = [...productos];

    crearBotonesCategorias();

    mostrarProductosPagina();
    actualizarCarrito();

})
.catch(error => {

    console.error(error);
    const estado = document.createElement("p");
    estado.className = "estadoCatalogo";
    estado.textContent = "No se pudo cargar el catálogo. Vuelve a cargar la página.";
    document.getElementById("productos").replaceChildren(estado);

});
// hace los botones de categorias y subcats, na mas
// si le das click cambia el filtro y se repinta todo otra vez
function crearBotonesCategorias(){

    const contenedor =
    document.getElementById("categorias");

    contenedor.innerHTML = "";

    // Botón TODOS
    const btnTodos =
    document.createElement("button");

    btnTodos.textContent =
    "Todos los productos";

    btnTodos.className =
    "btnCategoria";

    if(
        categoriaSeleccionada === ""
    ){
        btnTodos.classList.add("activa");
    }

    btnTodos.onclick = () => {
        //Aqui se hacen los click en las categorias y subcategorias
        categoriaSeleccionada = "";
        subcategoriaSeleccionada = "";

        aplicarFiltros();
        crearBotonesCategorias();

    };

    contenedor.appendChild(btnTodos);


    // Categorías
    const categorias = [

        ...new Set(
            productos.map(
                p => p.categoria
            )
        )

    ].sort();


    const categoriasPrincipales = [
        "HERRAMIENTAS MANUALES", "TORNILLOS", "PLOMERIA", "ILUMINACION", "BOMBAS DE AGUA"
    ];
    const ordenCategorias = [
        ...categoriasPrincipales.filter(cat => categorias.includes(cat)),
        ...categorias.filter(cat => !categoriasPrincipales.includes(cat))
    ];

    ordenCategorias.forEach(cat => {

        const grupo =
        document.createElement("div");

        grupo.className =
        "grupoCategoria";


        const boton =
        document.createElement("button");

        boton.className =
        "btnCategoria";

        boton.innerHTML = `
    <span>${nombreCategoria(cat)}</span>
    <span>
        ${
            categoriaSeleccionada === cat
            ? "⌄"
            : "›"
        }
    </span>
`;

        if(
            categoriaSeleccionada === cat
        ){
            boton.classList.add("activa");
        }


        boton.onclick = () => {

            if(
                categoriaSeleccionada === cat
            ){

                categoriaSeleccionada = "";
                subcategoriaSeleccionada = "";

            }else{

                categoriaSeleccionada = cat;
                subcategoriaSeleccionada = "";

            }

            aplicarFiltros();
            crearBotonesCategorias();

        };

        grupo.appendChild(boton);


        // Subcategorías
        if(
            categoriaSeleccionada === cat
        ){

            const subcontenedor =
            document.createElement("div");

            subcontenedor.className =
            "subcategoriasOcultas";


            const subcategorias = [

                ...new Set(

                    productos
                    .filter(
                        p =>
                        p.categoria === cat
                    )
                    .map(
                        p => p.subcategoria
                    )

                )

            ].sort();


            subcategorias.forEach(sub => {

                const btnSub =
                document.createElement("button");

                btnSub.textContent =
                sub;

                btnSub.className =
                "btnSubcategoria";

                if(
                    subcategoriaSeleccionada
                    === sub
                ){
                    btnSub.classList.add("activa");
                }

                btnSub.onclick = () => {

                    subcategoriaSeleccionada =
                    (
                        subcategoriaSeleccionada
                        === sub
                    )
                    ? ""
                    : sub;

                    aplicarFiltros();
                    crearBotonesCategorias();

                };

                subcontenedor.appendChild(
                    btnSub
                );

            });

            grupo.appendChild(
                subcontenedor
            );

        }

        contenedor.appendChild(
            grupo
        );

    });

}
// checa que productos entran en la pagina y los muestra, para que no queden mal contados
const etiquetasCategorias = {
    "TORNILLOS": "Tornillería",
    "PLOMERIA": "Plomería",
    "ILUMINACION": "Iluminación",
    "HERRAMIENTAS MANUALES": "Herramientas manuales",
    "HERRAMIENTAS ELECTRICAS": "Herramientas eléctricas",
    "BOMBAS DE AGUA": "Bombas de agua",
    "MEDICION": "Medición",
    "CERRAJERIA": "Cerrajería",
    "FIJACION": "Fijación"
};

function nombreCategoria(categoria){
    return etiquetasCategorias[categoria] || categoria.charAt(0) + categoria.slice(1).toLowerCase();
}

function mostrarProductosPagina(){
    document.getElementById("tituloCatalogo").textContent = categoriaSeleccionada
        ? nombreCategoria(categoriaSeleccionada)
        : "Todos los productos";

    // Agrupar una sola vez para que la paginación sea correcta
    productosAgrupados = agruparProductos(
        productosFiltrados
    );

    const orden = document.getElementById("ordenCatalogo").value;
    if(orden !== "relevancia"){
        const direccion = orden === "asc" ? 1 : -1;
        productosAgrupados.sort((a, b) => direccion * a.nombre.localeCompare(b.nombre, "es"));
    }

    const inicio =
        (paginaActual - 1) *
        PRODUCTOS_POR_PAGINA;

    const fin =
        inicio +
        PRODUCTOS_POR_PAGINA;

    const pagina = productosAgrupados.slice(inicio, fin);

    mostrarProductos(pagina);

    actualizarPaginacion();

}
const cartasPintura = {
    "DG": {
        nombre: "Esmalte DG",
        tonos: [
            ["Amarillo seguridad", "#f6a813", "3016"],
            ["Amarillo Caterpillar", "#f9b528", "3065"],
            ["Amarillo óxido", "#a66e14", "3062"],
            ["Oro", "#948044", "3097"],
            ["Plata", "#c1c1c1", "3098"],
            ["Naranja", "#e73f1d", "3017"],
            ["Rojo cardenal", "#951913", "3018"],
            ["Rojo Coca", "#aa1915", "3067"],
            ["Rojo óxido", "#751710", "3022"],
            ["Gris Yucatán", "#7d7d7d", "3015"],
            ["Marrón", "#62130e", "3060"],
            ["Rojo rústico", "#8e2313", "3096"],
            ["Azul Prusia", "#1e1f41", "3079"],
            ["Azul eléctrico", "#004b8f", "3108"],
            ["Azul Pepsi", "#01508c", "3068"],
            ["John Deere", "#315c27", "3066"],
            ["Verde orgánico", "#035d3a", "3061"],
            ["Café anodizado", "#775d42", "3057"],
            ["Chocolate", "#22160e", "3059"],
            ["Chocolate mate", "#29180e", "3055"],
            ["Bronce", "#af7146", "3099"],
            ["Blanco ostión", "#f4eedb", "3070"],
            ["Blanco", "#ffffff", ""]
        ]
    },
    "DIAMACRIL": {
        nombre: "Diamacril",
        tonos: [
            ["Blanco ostión", "#eaeadf", "508"],
            ["Piñón", "#c1b7b1", "504"],
            ["Amarillo napolitano", "#e5a86d", "537"],
            ["Mostaza", "#ae7e11", "521"],
            ["Naranja fuego", "#ed6317", "530"],
            ["Champaña", "#eadbbc", "507"],
            ["Marfil", "#f5d9be", "502"],
            ["Verde tierno", "#a5c175", "538"],
            ["Amarillo concentrado", "#f2e600", "505"],
            ["Rojo cardenal", "#e72e43", "517"],
            ["Crema", "#f9e3b2", "503"],
            ["Azul verde", "#6bc4c1", "522"],
            ["Verde básico", "#047b65", "531"],
            ["Verde manzana", "#d3e5bb", "514"],
            ["Rojo indio", "#843e1d", "527"],
            ["Rosa mexicano", "#de73ac", "533"],
            ["Lila", "#b783b9", "524"],
            ["Verde bosque", "#0c4c24", "526"],
            ["Tangerina", "#e29849", "539"],
            ["Violeta", "#58338b", "532"],
            ["Azul rey", "#283474", "529"],
            ["Azul Olimpia", "#7bacc0", "525"],
            ["Cocoa", "#41251c", "528"],
            ["Blanco", "#ffffff", ""],
            ["Negro", "#161616", ""]
        ]
    },
    "DIAMALUXE": {
        nombre: "Diamaluxe",
        tonos: [
            ["Verde tierno", "#c4cf01", "731"],
            ["Crema", "#fed988", "709"],
            ["Champaña", "#faeac0", "711"],
            ["Verde Cordova", "#56ab6e", "724"],
            ["Blanco reflexión", "#f3f6e7", "766"],
            ["Verde Aruba", "#7eb523", "748"],
            ["Olivo", "#7c9369", "768"],
            ["Amarillo napolitano", "#f3b355", "713"],
            ["Paja", "#fee6ac", "763"],
            ["Verde bosque", "#014638", "702"],
            ["Rojo intenso", "#df0211", "704"],
            ["Tangerina", "#ec8d40", "722"],
            ["Naranja", "#e1592c", "707"],
            ["Gris sombra", "#ccd2d4", "764"],
            ["Turquesa", "#00959b", "765"],
            ["Violeta", "#061d65", "705"],
            ["Amarillo concentrado", "#ffeb00", "703"],
            ["Uva", "#825a9a", "752"],
            ["Rosa mexicano", "#d53c79", "716"],
            ["Rojo escarlata", "#940e27", "753"],
            ["Verde claro", "#c4e1c5", "749"],
            ["Azul intenso", "#014280", "706"],
            ["Alpino", "#396f8f", "745"],
            ["Blanco ostión", "#f6f0de", "708"],
            ["Mostaza", "#ca9842", "720"],
            ["Chocolate", "#5e4237", "754"],
            ["Rojo óxido", "#923c2b", "721"],
            ["Azul griego", "#038ac8", "718"],
            ["Azul cielo", "#90cfe0", "746"],
            ["Azul colonial", "#1d4092", "723"],
            ["Durazno", "#f5c489", "719"],
            ["Blanco", "#ffffff", "700"],
            ["Negro", "#161616", "701"]
        ]
    },
    "DIAMANTE": {
        nombre: "Diamacolor",
        tonos: [
            ["Naranja básico", "#e6361b", "137"],
            ["Rojo básico", "#e6241d", "135"],
            ["Verde básico", "#007839", "138"],
            ["Azul básico", "#054d97", "136"],
            ["Violeta básico", "#432684", "139"],
            ["Amarillo básico", "#ffea22", "134"],
            ["Napolitano", "#cc9228", "128"],
            ["Salmón", "#f7b7a6", "108"],
            ["Verde suave", "#a3d3be", "118"],
            ["Turquesa", "#67c1ba", "117"],
            ["Marfil", "#f4e49c", "103"],
            ["Capuchino", "#776249", "129"],
            ["Ocre", "#875e26", "121"],
            ["Azul verde", "#72c6c8", "116"],
            ["Azul griego", "#6d9caf", "119"],
            ["Amarillo", "#f9ec6a", "106"],
            ["Naranja", "#ee725f", "107"],
            ["Verde tierno", "#86bf5c", "122"],
            ["Blanco ostión", "#e0ddd5", "111"],
            ["Rosa mexicano", "#ee8fb6", "115"],
            ["Rojo óxido", "#50160e", "120"],
            ["Blanco", "#ffffff", "100"]
        ]
    },
    "Barniz": {
        nombre: "Barniz entintado",
        tonos: [
            ["Roble claro", "#9a4215", ""],
            ["Roble oscuro", "#6e2c12", ""],
            ["Caoba", "#e47634", ""],
            ["Nogal", "#785a14", ""],
            ["Cedro", "#ac4c3f", ""],
            ["Chocolate", "#22100b", ""],
            ["Transparente", "transparent", ""]
        ]
    },
    "D-50": {
        nombre: "Esmalte D-50",
        tonos: [
            ["Blanco ostión", "#dccb9c", "063"],
            ["Crema capricho", "#fdd157", "053"],
            ["Amarillo limón", "#ffd301", "084"],
            ["Amarillo intenso", "#f9bc02", "054"],
            ["Café tabaco", "#513d2b", "071"],
            ["Verde tierno", "#ccbd03", "082"],
            ["Mostaza", "#a87920", "065"],
            ["Chocolate", "#34281a", "086"],
            ["Verde limón", "#62a330", "088"],
            ["Café claro", "#664424", "075"],
            ["Uva", "#4e3461", "087"],
            ["Turquesa real", "#23ab86", "060"],
            ["Naranja fuego", "#e65b14", "066"],
            ["Azul marino", "#011e32", "070"],
            ["Verde esmeralda", "#276038", "067"],
            ["Azul cielo", "#9bbdad", "089"],
            ["Rojo", "#bc072d", "068"],
            ["Azul ártico", "#006281", "080"],
            ["Gris maquinaria", "#6f7b77", "079"],
            ["Rojo teja", "#943d21", "069"],
            ["Blanco", "#ffffff", "050"],
            ["Negro", "#161616", "051"]
        ]
    },
    "D-500": {
        nombre: "Esmalte D-500",
        tonos: [
            ["Rosa colonial", "#e15478", "5042"],
            ["Azul cielo", "#79c4c4", "5017"]
        ]
    },
    "DECO": {
        nombre: "Decoflex",
        tonos: [
            ["Marfil", "#faf8c9", ""],
            ["Crema", "#f4ddb7", ""],
            ["Ocre", "#ecc37a", ""],
            ["Violeta", "#e8c7eb", ""],
            ["Azul verde", "#69c3cb", ""],
            ["Salmón", "#ecc6b3", ""],
            ["Piñón", "#cfc1b5", ""],
            ["Durazno", "#eeccb0", ""],
            ["Blanco ostión", "#d8d6c9", ""],
            ["Verde suave", "#96e3cd", ""],
            ["Azul mar", "#7ccce3", ""],
            ["Turquesa", "#70d2c5", ""],
            ["Rosa mexicano", "#f4c4d2", ""],
            ["Rojo óxido", "#9e4a49", ""],
            ["Azul griego", "#60b6e4", ""],
            ["Flamingo", "#ebc0c1", ""],
            ["Verde tierno", "#82c298", ""],
            ["Blanco", "#ffffff", ""]
        ]
    }
};

const tonosPinturaPorLinea = {
    "DG": {"3355": 22, "3356": -1, "3607": 9, "4529": 0, "4575": 6, "4743": 8, "8691": 19, "4530": 17, "4029": -1, "4744": 18, "3675": 10, "8429": 16, "4531": -1, "4576": 1, "4577": 15, "8430": 7, "4578": 14, "5309": -1, "5495": 11, "4932": 3, "4933": 4, "4532": 20, "8428": 13, "7126": 6, "6246": 8, "5624": 0, "3819": 22, "3928": -1, "6542": 18, "4118": -1, "4579": 1, "4580": 15, "6906": 21, "5669": 13},
    "DIAMACRIL": {"4363": 23, "4741": 6, "7326": 10, "4232": 1, "4013": 8, "4175": 5, "5776": 0, "8685": 13, "4014": 9, "7308": 3, "8686": 11, "4173": 16, "4323": 21, "7309": 14, "4362": 22, "4015": 20, "4016": 4, "4017": 12, "4018": 19, "4019": 15, "4574": -1, "8687": -1, "7537": 2, "5710": 7, "5711": 18, "4236": 23, "4237": 24, "5724": 6, "2520": 1, "4020": 8, "8688": 13, "4021": 9, "2527": 11, "4403": 16, "8689": 17, "4561": 22, "4022": 20, "4023": 4, "4024": 12, "4025": 19, "4026": 15, "8690": -1, "5712": 7, "5713": 18},
    "DIAMALUXE": {"7256": 31, "7257": 16, "7258": 1, "1986": 18, "7259": 30, "1989": 11, "7260": 29, "7261": 28, "7262": 5, "7263": 13, "7264": 14, "2485": 7, "7211": 31, "7212": 16, "7265": 1, "4303": 2, "5678": 7, "7213": 18, "7266": 27, "7267": 30, "7214": 11, "7215": 29, "7216": 3, "7217": 22, "7218": 5, "7219": 14},
    "DIAMANTE": {"5308": 21, "6783": 10, "6785": 16, "6786": 7, "5868": 9, "7127": 14, "5494": 20, "7185": 12, "5870": 17, "5871": 6, "4003": 5, "4004": 1, "4008": 3, "4005": 0, "4007": 2, "4009": 4, "5869": -1, "5897": -1, "6784": -1, "7767": 19, "5261": 21, "6788": 7, "7768": 19, "6781": 13, "5863": 9, "8684": 8, "7128": 14, "5865": 17, "5866": 6, "8683": 11, "4006": 5, "4010": 1, "4929": 3, "4011": 0, "4012": 2, "4930": 4, "5864": -1, "5867": -1, "6787": 8, "8692": 13, "8693": 11},
    "Barniz": {"2490": 6, "2491": 0, "2492": 1, "2493": 2, "2495": 4, "2484": 6, "2488": 5},
    "D-50": {"2449": 20, "2450": 21, "2453": 3, "2455": 11, "4742": 0, "2457": -1, "2459": -1, "2460": 19, "2461": 13, "2462": 9, "2465": 18, "2466": 17, "2467": 5, "4524": 2, "4525": 10, "4028": 8, "5674": -1, "2458": 14, "2430": 20, "2431": 21, "2434": 3, "2435": -1, "2436": 11, "2438": -1, "2440": -1, "2441": 19, "2442": 13, "2444": -1, "2443": 9, "2446": 18, "2447": 17, "2448": 5, "4526": 2, "4527": 10, "4581": 8, "2439": 14, "5898": 15, "5673": -1, "2468": 20, "2474": 21, "2471": 11, "5307": 0, "2472": 12, "2473": 16, "2469": 13, "5227": 9, "4030": 18, "2477": 17, "5670": -1, "5725": 2, "5902": -1, "5901": 15, "5899": -1, "2478": 20, "2479": 21, "2480": 11, "2481": 12, "2483": 17},
    "D-500": {"3966": -1, "8694": 1, "8431": -1, "8737": 1},
    "DECO": {"2521": 17, "2522": 0, "2523": 1, "3541": 2, "2524": 6, "2525": 7, "2526": 8, "2529": 12, "2531": 15, "2532": 3, "2533": 4, "2534": 5, "2535": 9, "2536": 10, "2537": 11, "2538": 13, "4001": 14, "3964": 16, "2540": 17, "2541": 0, "2542": 1, "4573": 2, "2543": 6, "2544": 7, "2545": 8, "2548": 12, "2549": -1, "2550": 15, "2551": 3, "2552": 4, "2553": 5, "2554": 9, "2555": 10, "2556": 11, "2557": 13, "2558": 14, "3965": 16, "5667": -1}
};

const tonosPinturaPorCodigo = new Map(
    Object.entries(tonosPinturaPorLinea).flatMap(([linea, tonos]) =>
        Object.entries(tonos).map(([codigo, indice]) => [codigo, [linea, indice]])
    )
);

function crearMuestraPintura([nombre, color, codigo]) {
    const muestra = document.createElement("span");
    muestra.className = "pintura-muestra";

    const recuadro = document.createElement("span");
    recuadro.className = "pintura-recuadro";
    recuadro.setAttribute("aria-hidden", "true");
    if (color === "transparent") {
        recuadro.classList.add("pintura-transparente");
    } else {
        recuadro.style.backgroundColor = color;
    }

    const etiqueta = document.createElement("span");
    etiqueta.textContent = nombre;

    if (codigo) {
        const referencia = document.createElement("small");
        referencia.textContent = codigo;
        etiqueta.append(referencia);
    }

    muestra.append(recuadro, etiqueta);
    return muestra;
}

const envasesPintura = {
    // Archivo y rectángulo visible [x, y, ancho, alto] en la carta original.
    "DG": ["dg", 120, 609, 392, 505],
    "DIAMACRIL": ["diamacril", 73, 602, 431, 551],
    "DIAMALUXE": ["diamaluxe", 219, 572, 419, 552],
    "DIAMANTE": ["diamacolor", 145, 572, 391, 509],
    "Barniz": ["barniz", 60, 515, 449, 579],
    "D-50": ["d-50", 107, 617, 369, 480],
    "D-500": ["d-500", 87, 574, 436, 568],
    "DECO": ["decoflex", 114, 664, 352, 461]
};

const envasesPinturaCuatroLitros = {
    "DIAMACRIL": "imagenes3/envase-diamacril-4l.webp",
    "DIAMALUXE": "imagenes3/envase-diamaluxe-4l.webp",
    "DIAMANTE": "imagenes3/envase-diamacolor-4l.webp"
};

const fotosPinturaPorCodigo = {
    "5725": "imagenes/5725.jpg"
};

function mostrarFotoPintura(tarjeta, producto) {
    const codigo = String(producto.codigo);
    const [linea, indice] = tonosPinturaPorCodigo.get(codigo) || [];
    const carta = cartasPintura[linea];
    if (!carta) {
        mostrarImagenProducto(tarjeta, producto.nombre, producto.imagen, producto.imagenReferencia);
        return;
    }

    const foto = document.createElement("div");
    foto.className = "pintura-foto";

    const envase = document.createElement("figure");
    envase.className = "pintura-envase";
    const recorte = document.createElement("div");
    recorte.className = "pintura-envase-recorte";
    recorte.setAttribute("role", "img");
    recorte.setAttribute("aria-label", "Envase de " + carta.nombre);

    const [archivo, x, y, ancho, alto] = envasesPintura[linea];
    const anchoCarta = 2047;
    const altoCarta = 1716;
    recorte.style.setProperty("--proporcion-envase", ancho + " / " + alto);
    recorte.style.setProperty("--ancho-relativo", (ancho / alto * 158) + "px");
    recorte.style.backgroundImage = 'url("imagenes3/envase-' + archivo + '.webp")';
    recorte.style.backgroundSize = (anchoCarta / ancho * 100) + "% " + (altoCarta / alto * 100) + "%";
    recorte.style.backgroundPosition = (x / (anchoCarta - ancho) * 100) + "% " + (y / (altoCarta - alto) * 100) + "%";

    const nota = document.createElement("figcaption");
    nota.textContent = "Envase de referencia";
    envase.append(recorte, nota);

    const rutaPropia = fotosPinturaPorCodigo[codigo];
    const esDeCuatroLitros = /(?:^|\s)4\s*L(?:T|ITROS?)?\b/i.test(producto.nombre);
    const rutaEnvase = esDeCuatroLitros ? envasesPinturaCuatroLitros[linea] : undefined;
    const rutaFoto = rutaPropia || rutaEnvase;

    if (rutaFoto) {
        const imagen = document.createElement("img");
        imagen.className = "pintura-foto-propia";
        imagen.alt = rutaPropia
            ? [producto.nombre, producto.medida].filter(Boolean).join(" ")
            : "Cubeta de 4 litros de " + carta.nombre;
        imagen.addEventListener("load", () => {
            envase.replaceChildren(imagen, ...(rutaPropia ? [] : [nota]));
        }, { once: true });
        imagen.src = rutaFoto;
    }
    foto.append(envase);

    const tono = carta.tonos[indice];
    if (tono) {
        const muestra = crearMuestraPintura(tono);
        muestra.classList.add("pintura-muestra-destacada");
        foto.classList.add("pintura-foto-con-tono");
        foto.append(muestra);
    }

    tarjeta.firstElementChild.replaceWith(foto);
}

function agregarCartaPintura(tarjeta, producto) {
    const [linea] = tonosPinturaPorCodigo.get(String(producto.codigo)) || [];
    const carta = cartasPintura[linea];
    if (!carta) return;

    const presentacion = normalizarTexto(producto.nombre).replace(/\s+/g, " ");
    const tonosRegistrados = new Set();
    productos.forEach(item => {
        if (item.categoria !== producto.categoria || item.subcategoria !== producto.subcategoria) return;

        const tono = tonosPinturaPorCodigo.get(String(item.codigo));
        if (tono?.[0] === linea && tono[1] >= 0 &&
            normalizarTexto(item.nombre).replace(/\s+/g, " ") === presentacion) {
            tonosRegistrados.add(tono[1]);
        }
    });
    if (!tonosRegistrados.size) return;

    const detalles = document.createElement("details");
    detalles.className = "pintura-carta";

    const resumen = document.createElement("summary");
    resumen.textContent = "Carta de colores · " + carta.nombre;

    const lista = document.createElement("ul");
    lista.className = "pintura-lista";
    carta.tonos.filter((_, i) => tonosRegistrados.has(i)).forEach(tono => {
        const elemento = document.createElement("li");
        elemento.append(crearMuestraPintura(tono));
        lista.append(elemento);
    });

    const nota = document.createElement("p");
    nota.className = "pintura-nota";
    nota.textContent = "Tonos aproximados de esta presentación.";
    detalles.append(resumen, lista, nota);
    tarjeta.querySelector(".card-body").append(detalles);
}

const carpetasImagenes = ["imagenes", "imagenes2", "imagenes3", "imagenes4", "imagenes5"];

function resolverRutasImagen(rutaImagen){

    const ruta = String(rutaImagen || "").trim();
    if(!ruta) return [];

    const local = ruta.match(/^(?:\.\/|\/+)?(imagenes[2-9]?|imagenes[1-9][0-9]+)\/(.+)$/);
    if(!local) return [ruta];

    const [, carpetaOriginal, archivo] = local;
    return [
        carpetaOriginal,
        ...carpetasImagenes.filter(carpeta => carpeta !== carpetaOriginal)
    ].map(carpeta => `${carpeta}/${archivo}`);

}

function mostrarImagenProducto(tarjeta, nombre, rutaImagen, esReferencia = false){

    const rutas = resolverRutasImagen(rutaImagen);
    const sinImagen = document.createElement("div");
    sinImagen.className = "sin-imagen";
    sinImagen.textContent = "Sin imagen";

    const anterior = tarjeta.firstElementChild;
    if(rutas.length === 0){
        anterior.replaceWith(sinImagen);
        return;
    }

    const imagen = document.createElement("img");
    imagen.loading = "lazy";
    imagen.alt = esReferencia ? nombre + " (imagen de referencia)" : nombre;
    imagen.classList.toggle("imagen-referencia", Boolean(esReferencia));

    let indice = 0;
    imagen.addEventListener("error", () => {
        if(imagen.parentElement !== tarjeta) return;
        indice++;
        if(indice < rutas.length){
            imagen.src = rutas[indice];
        } else {
            imagen.replaceWith(sinImagen);
        }
    });

    anterior.replaceWith(imagen);
    imagen.src = rutas[indice];

}
function obtenerInformacion(item){

    if(!item) return "";

    return [
        item.informacion,
        item.complemento0,
        item.complemento1,
        item.complemento2,
        item.complemento3,
        item.complemento4
    ]
    .filter(valor =>
        valor !== undefined &&
        valor !== null &&
        String(valor).trim() !== ""
    )
    .map(valor => String(valor).trim())
    .join("\n");

}
// dibuja los productos en pantalla
// cada tarjeta es una carta con su info y botoncito para agregar
function mostrarProductos(lista){

    const contenedor =
    document.getElementById("productos");

    contenedor.innerHTML = "";

    if(lista.length === 0){
        const estado = document.createElement("p");
        estado.className = "estadoCatalogo";
        estado.textContent = "No encontramos productos con esta búsqueda.";
        contenedor.appendChild(estado);
        return;
    }

    lista.forEach(producto => {

    const tieneVariantes =
        producto.variantes &&
        producto.variantes.length > 0;

        const tarjeta =
        document.createElement("div");

        tarjeta.className = "card";

        const tieneCartaPintura = producto.categoria === "PINTURA" && tonosPinturaPorCodigo.has(String(producto.codigo));

        const infoInicial = tieneVariantes
            ? obtenerInformacion(producto.variantes[0])
            : obtenerInformacion(producto);

        const tieneInfo =
            Boolean(infoInicial) ||
            (tieneVariantes && producto.variantes.some(v =>
                obtenerInformacion(v) !== ""
            ));

        tarjeta.innerHTML = `

            <div class="sin-imagen"></div>

            <div class="card-body">
            
                <h3>${producto.nombre}</h3>
               
            ${
                producto.medida && !tieneVariantes
                ? `
                <div class="codigo">
                    Opciones: ${producto.medida}
                </div>
                `
                : ""
            }

            <div class="codigo">
                Categoría: ${nombreCategoria(producto.categoria)}
            </div>

            ${
    tieneVariantes
    ?
    `
    <div class="campoMedida">

        <label>${tieneCartaPintura ? "Color" : "Opciones"}</label>

        <select
            class="selectorMedida"
            aria-label="${tieneCartaPintura ? "Color" : "Opciones"}"
            data-nombre="${producto.nombre}">
            
            ${
            // para las variantes de producto, pueden ser medidas o colores o lo que sea
                producto.variantes
                .map(v => `
                    <option
                        value="${v.codigo}"
                        data-unidad="${v.unidad}"
                    >
                        ${v.medida}
                    </option>
                `)
                .join("")
            }

        </select>

    </div>

    <div class="codigo codigoProducto">

        Código:
        ${producto.variantes[0].codigo}

    </div>
    `
    :
    `
    <div class="codigo">
        Código:
        ${producto.codigo}
    </div>
    `
}

            <div class="codigo">
                Unidad:
                ${producto.unidad || producto.Unidad || ""}
            </div>

            ${
                (producto.unidad2 && producto.unidad2.trim() !== "")
                ?
                `
                <div class="codigo">
                    Unidad alternativa:
                    <select class="selectorUnidad">
                        <option value="${producto.unidad}">${producto.unidad}</option>
                        <option value="${producto.unidad2}">${producto.unidad2}</option>
                    </select>
                </div>
                `
                : ""
            }

            </div>

            <div class="card-footer">
                <button
                    data-codigo="${
                        tieneVariantes
                        ? producto.variantes[0].codigo
                        : producto.codigo
                    }"
                    data-unidad="${producto.unidad || ''}"
                    data-medida="${producto.medida || ''}">
                        + Agregar
                </button>
                ${
                    tieneInfo
                    ? `
                    <button
                        class="btnInfo"
                        data-info="${encodeURIComponent(infoInicial)}"
                    >
                        Información
                    </button>
                    `
                    : ""
                }

            </div>

        `;

        if(tieneCartaPintura){
            mostrarFotoPintura(tarjeta, producto);
            agregarCartaPintura(tarjeta, producto);
        } else {
            mostrarImagenProducto(tarjeta, producto.nombre, producto.imagen, producto.imagenReferencia);
        }

        const boton =
            tarjeta.querySelector(
                "button"
            );

        const selectorUnidad =
            tarjeta.querySelector(
                ".selectorUnidad"
            );

        // Si hay selector de unidad, inicializamos el data-unidad del botón
        if(selectorUnidad){
            boton.dataset.unidad = selectorUnidad.value || (boton.dataset.unidad || "");
            selectorUnidad.addEventListener("change", () => {
                boton.dataset.unidad = selectorUnidad.value;
            });
        }

        boton.addEventListener(
            "click",
            () => {
                const unidadSel = boton.dataset.unidad || boton.getAttribute('data-unidad') || '';
                const medidaSel = boton.dataset.medida || boton.getAttribute('data-medida') || '';
                agregarCarrito(boton.dataset.codigo, 1, unidadSel, medidaSel);
            }
        );

        contenedor.appendChild(
            tarjeta
        );

        const btnInfo = tarjeta.querySelector('.btnInfo');
        if(btnInfo){
            btnInfo.addEventListener('click', () => {
                const info = decodeURIComponent(btnInfo.dataset.info || '');
                const overlay = document.getElementById('overlay');
                if(overlay) overlay.classList.add('activo');

                let modal = document.getElementById('infoModal');
                if(!modal){
                    modal = document.createElement('div');
                    modal.id = 'infoModal';
                    modal.className = 'infoModal';
                    document.body.appendChild(modal);
                }

                modal.innerHTML = `
                    <div class="infoModalContent">
                        <button id="cerrarInfo" class="btnCerrarInfo">✕</button>
                        <h3>${producto.nombre}</h3>
                        <div class="infoTexto">${info.replace(/\n/g,'<br>')}</div>
                    </div>
                `;

                const cerrar = modal.querySelector('#cerrarInfo');
                if(cerrar){
                    cerrar.addEventListener('click', () => {
                        if(overlay) overlay.classList.remove('activo');
                        modal.remove();
                    });
                }

                if(overlay){
                    overlay.addEventListener('click', () => {
                        overlay.classList.remove('activo');
                        if(modal) modal.remove();
                    }, { once: true });
                }

            });
        }

        // Forzar layout de tarjeta en columna para que el botón quede abajo
        tarjeta.style.display = "flex";
        tarjeta.style.flexDirection = "column";
        const cuerpo = tarjeta.querySelector(".card-body");
        if(cuerpo){
            cuerpo.style.flex = "1";
        }

        if(tieneVariantes){

            const selector =
                tarjeta.querySelector(
                    ".selectorMedida"
                );

            const codigoDiv =
                tarjeta.querySelector(
                    ".codigoProducto"
                );

            const boton =
                tarjeta.querySelector(
                    "button"
                );

            selector.addEventListener(
                "change",
                () => {

                            const variante =
                        producto.variantes.find(
                            v => String(v.codigo) === String(selector.value)
                        );

                    codigoDiv.innerHTML =
                        `Código: ${selector.value}`;

                    boton.dataset.codigo = selector.value;

                    // actualizar medida en el boton (texto de la option)
                    const opt = selector.options[selector.selectedIndex];
                    const medidaSel = opt ? opt.text : '';
                    boton.dataset.medida = medidaSel;

                    // si la variante trae unidad, actualizar selector de unidad (SOLO SI EXISTE)
                    const selUnidad = tarjeta.querySelector('.selectorUnidad');
                    if(selUnidad && variante && variante.unidad){
                        selUnidad.value = variante.unidad;
                        boton.dataset.unidad = variante.unidad;
                    }

                    if(variante && tieneCartaPintura){
                        mostrarFotoPintura(tarjeta, variante);
                    } else if(variante){
                        mostrarImagenProducto(
                            tarjeta,
                            variante.nombre || producto.nombre,
                            variante.imagen,
                            variante.imagenReferencia
                        );
                    }

                    const btnInfo = tarjeta.querySelector('.btnInfo');
                    if(btnInfo){
                        const nuevaInfo = variante
                            ? obtenerInformacion(variante)
                            : obtenerInformacion(producto);

                        if(String(nuevaInfo).trim() !== ""){
                            btnInfo.dataset.info = encodeURIComponent(nuevaInfo);
                            btnInfo.style.display = '';
                        } else {
                            btnInfo.style.display = 'none';
                        }
                    }

                }
            );

        }

    });

}

// mete el producto al carrito con el codigo
// si ya esta, solo le suma mas cantidad y ya
function generarKey(codigo, unidad, medida){
    return `${codigo}::${unidad||''}::${medida||''}`;
}

function agregarCarrito(codigo, cantidad = 1, unidad = '', medida = ''){

    cantidad = Number(cantidad);
    if(isNaN(cantidad) || cantidad < 1) cantidad = 1;

    const carritoVacio = carrito.length === 0;

    const producto =
    productos.find(
        p => String(p.codigo) === String(codigo)
    );

    if(!producto) return;

    const key = generarKey(codigo, unidad, medida);

    const existente =
    carrito.find(
        p => p._key === key
    );

    if(existente){

        existente.cantidad += cantidad;

    }else{

        const item = {
            ...producto,
            cantidad: cantidad,
            unidadSeleccionada: unidad || producto.unidad || '',
            medidaSeleccionada: medida || producto.medida || '',
            _key: key
        };

        carrito.push(item);

    }

    guardarCarrito();

    if(carritoVacio){
        lanzarConfetiCarrito();
    }

}

// Guarda el carrito en el navegador y actualiza la vista (como me enseño victor xd)
function guardarCarrito(){

    localStorage.setItem(
        "carrito",
        JSON.stringify(carrito)
    );

    actualizarCarrito();

}

// refresca el carrito en la pantalla y pone bien el contador de items
function actualizarCarrito(){

    const lista =
    document.getElementById(
        "listaCarrito"
    );

    lista.innerHTML = "";

    let total = 0;

    carrito.forEach(item => {

        total += item.cantidad;

        const div = document.createElement("div");
        div.className = "itemCarrito";

        const unidadTexto = item.unidadSeleccionada || item.unidad || "";
        const medidaTexto = item.medidaSeleccionada || item.medida || "";

        div.innerHTML = `
            <strong>${item.nombre}</strong>
            <br>
            Código: ${item.codigo}
            ${unidadTexto ? `<br>Unidad: ${unidadTexto}` : ''}
            ${medidaTexto ? `<br>Medida: ${medidaTexto}` : ''}
            <div class="controles">
                <button class="btnMenos" data-key="${item._key}">−</button>

                <input
                    type="number"
                    min="1"
                    value="${item.cantidad}"
                    class="cantidadInput"
                    data-key="${item._key}"
                >

                <button class="btnMas" data-key="${item._key}">+</button>

                <button class="btnEliminar" data-key="${item._key}">🗑️</button>
            </div>
        `;

        lista.appendChild(div);

        // Agregar event listeners usando data-key en lugar de onclick inline
        const btnMenos = div.querySelector('.btnMenos');
        const btnMas = div.querySelector('.btnMas');
        const btnEliminar = div.querySelector('.btnEliminar');
        const inputCantidad = div.querySelector('.cantidadInput');

        if(btnMenos){
            btnMenos.addEventListener('click', () => {
                cambiarCantidad(item._key, -1);
            });
        }

        if(btnMas){
            btnMas.addEventListener('click', () => {
                cambiarCantidad(item._key, 1);
            });
        }

        if(inputCantidad){
            inputCantidad.addEventListener('change', () => {
                actualizarCantidad(item._key, inputCantidad.value);
            });
        }

        if(btnEliminar){
            btnEliminar.addEventListener('click', () => {
                eliminarProducto(item._key);
            });
        }

    });

    document
    .getElementById(
        "cantidadArticulos"
    )
    .innerText =
    `${total} artículos`;
    const contadorMovil =
document.getElementById(
    "contadorMovil"
);

if(contadorMovil){

    contadorMovil.innerText =
    total;

}

}

// Cambia la cantidad de ese producto en el carrito.
// Si se pone en 0 lo borra.
function cambiarCantidad(
    key,
    cambio
){

    const item = carrito.find(p => p._key === key);

    if(!item) return;

    item.cantidad += cambio;

    if(item.cantidad <= 0){
        carrito = carrito.filter(p => p._key !== key);
    }

    guardarCarrito();

}
// Actualiza la cantidad con el numero que escribió el user.
function actualizarCantidad(key, nuevaCantidad){

    nuevaCantidad = parseInt(nuevaCantidad);

    if(isNaN(nuevaCantidad) || nuevaCantidad < 1){
        eliminarProducto(key);
        return;
    }

    const item = carrito.find(p => p._key === key);

    if(!item) return;

    item.cantidad = nuevaCantidad;

    guardarCarrito();

}
// Saca el producto del carrito y guarda.
function eliminarProducto(key){

    carrito = carrito.filter(p => p._key !== key);

    guardarCarrito();

}
// Actualiza los botones de pagina y dice en que pagina estamos.
function actualizarPaginacion(){

    let paginacion =
    document.getElementById(
        "paginacion"
    );

    if(!paginacion){

        paginacion =
        document.createElement(
            "div"
        );

        paginacion.id =
        "paginacion";

        document
        .getElementById(
            "productos"
        )
        .after(
            paginacion
        );

    }

    const totalPaginas =
    Math.max(1, Math.ceil(
        productosAgrupados.length
        /
        PRODUCTOS_POR_PAGINA
    ));
    paginacion.hidden = totalPaginas <= 1;

    paginacion.innerHTML = `

        <button
        ${paginaActual === 1 ? "disabled" : ""}
        onclick="paginaAnterior()">

            ← Anterior

        </button>

        <span>

            Página
            ${paginaActual}
            de
            ${totalPaginas}

        </span>

        <button
        ${paginaActual === totalPaginas ? "disabled" : ""}
        onclick="paginaSiguiente()">

            Siguiente →

        </button>

    `;

}

// Va a la pagina anterior si hay.
function paginaAnterior(){

    if(paginaActual > 1){

        paginaActual--;

        mostrarProductosPagina();

        window.scrollTo(
            0,
            0
        );

    }

}

// Va a la pagina siguiente si no es la ultima.
function paginaSiguiente(){

    const totalPaginas =
    Math.ceil(
        productosAgrupados.length
        /
        PRODUCTOS_POR_PAGINA
    );

    if(paginaActual < totalPaginas){

        paginaActual++;

        mostrarProductosPagina();

        window.scrollTo(
            0,
            0
        );

    }

}

// Normaliza el texto para buscar tranqui sin tildes ni mayus (Rosita descubrio ese problema xd).
function normalizarTexto(texto){

    return String(texto)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

}
// Junta productos iguales con variantes para no repetir tarjetas. (Ya jalo, lo que me decias de las variables)
function agruparProductos(lista){

    const grupos = {};

    lista.forEach(producto => {

        const tieneMedida =
            producto.medida &&
            producto.medida.trim() !== "";

        if(!tieneMedida){

            grupos["SIN-" + producto.codigo] = {
                ...producto,
                variantes: null
            };

            return;
        }

        const clave =
            producto.nombre;

        if(!grupos[clave]){

            grupos[clave] = {

                ...producto,

                variantes: []

            };

        }

        grupos[clave]
        .variantes
        .push(producto);

    });

    // Si un grupo tiene solo 1 variante, no lo devolvemos como grupo:
    // retornamos la variante individual para que no se muestre selector.
    return Object.values(grupos).map(g => {
        if(g && g.variantes && Array.isArray(g.variantes)){
            if(g.variantes.length === 1){
                return g.variantes[0];
            }
            return g;
        }
        return g;
    });

}
// aplica lo que escribiste en el buscador y los filtros de categoria/subcategoria
function aplicarFiltros(){

    const texto =
    normalizarTexto(
        document
        .getElementById("buscador")
        .value
    );

    const palabras =
        texto === ""
        ? []
        : texto.split(/\s+/);

    productosFiltrados =
    productos.filter(producto => {

        const nombre =
        normalizarTexto(producto.nombre);

        const codigo =
        normalizarTexto(producto.codigo);

        const coincideTexto =

            palabras.length === 0 ||

            palabras.every(palabra =>

                codigo.includes(palabra)

                ||

                nombre
                .split(/\s+/)
                .some(termino =>
                    termino.startsWith(palabra)
                )

            );

        const coincideCategoria =

            categoriaSeleccionada === ""

            ||

            producto.categoria === categoriaSeleccionada;

        const coincideSubcategoria =

            subcategoriaSeleccionada === ""

            ||

            producto.subcategoria === subcategoriaSeleccionada;

        return (

            coincideTexto
            &&

            coincideCategoria
            &&

            coincideSubcategoria

        );

    });

    paginaActual = 1;

    mostrarProductosPagina();

}

document.getElementById("formBusqueda").addEventListener("submit", evento => {
    evento.preventDefault();
    aplicarFiltros();
    document.getElementById("tituloCatalogo").scrollIntoView({block: "nearest"});
});

document.getElementById("ordenCatalogo").addEventListener("change", () => {
    paginaActual = 1;
    mostrarProductosPagina();
});

document
.getElementById("buscador")
.addEventListener(
    "input",
    aplicarFiltros
);


document
.getElementById("btnWhats")
.addEventListener(
    "click",
    enviarWhatsApp
);

// arma el mensaje con el carrito y abre whatsapp para mandar la cotizacion, facil y rapido
function enviarWhatsApp(){

    if(carrito.length === 0){

        alert(
            "No hay productos seleccionados"
        );

        return;

    }

    let mensaje =

`Hola, me gustaría solicitar una cotización.

`;

    carrito.forEach((item, index) => {
        const unidadTexto = item.unidadSeleccionada || item.unidad || '';
        const medidaTexto = item.medidaSeleccionada || item.medida || '';

        mensaje += `${index+1}. ${item.nombre}\n`;
        mensaje += `Código: ${item.codigo}\n`;
        if(unidadTexto) mensaje += `Unidad: ${unidadTexto}\n`;
        if(medidaTexto) mensaje += `Medida: ${medidaTexto}\n`;
        mensaje += `Cantidad: ${item.cantidad}\n\n`;

    });

    const telefono =
document.getElementById("sucursal").value;

const nombreSucursal =
document.getElementById("sucursal").selectedOptions[0].text;

mensaje +=
`Sucursal seleccionada: ${nombreSucursal}`;

const url =
`https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;

    window.open(
        url,
        "_blank"
    );

}
const abrirCarrito = document.getElementById("abrirCarrito");
const cerrarCarrito = document.getElementById("cerrarCarrito");
const panelCarrito = document.getElementById("carrito");

function cambiarEstadoCarrito(abierto){
    panelCarrito.classList.toggle("abierto", abierto);
    panelCarrito.inert = !abierto;
    abrirCarrito.setAttribute("aria-expanded", String(abierto));
    if(abierto){
        cerrarCarrito.focus();
    } else {
        abrirCarrito.focus();
    }
}

abrirCarrito.addEventListener("click", () => cambiarEstadoCarrito(true));
cerrarCarrito.addEventListener("click", () => cambiarEstadoCarrito(false));
document.addEventListener("keydown", evento => {
    if(evento.key === "Escape" && panelCarrito.classList.contains("abierto")){
        cambiarEstadoCarrito(false);
    }
});

function lanzarConfetiCarrito(){

    const boton =
    document.getElementById("abrirCarrito");

    if(!boton || typeof confetti === "undefined") return;

    const rect =
    boton.getBoundingClientRect();

    confetti({
        particleCount: 80,
        spread: 70,
        origin: {
            x: (rect.left + rect.width/2) / window.innerWidth,
            y: (rect.top + rect.height/2) / window.innerHeight
        }
    });

    boton.classList.remove("rebote");

    void boton.offsetWidth;

    boton.classList.add("rebote");

    setTimeout(() => {
        boton.classList.remove("rebote");
    }, 600);
}
const abrirFiltros =
document.getElementById("abrirFiltros");

const panelFiltros =
document.querySelector(".filtros");

const overlayFiltros =
document.getElementById("overlayFiltros");

if(abrirFiltros){

    abrirFiltros.addEventListener(
        "click",
        () => {

            panelFiltros.classList.add("abierto");

            overlayFiltros.classList.add("activo");

        }
    );

}

if(overlayFiltros){

    overlayFiltros.addEventListener(
        "click",
        () => {

            panelFiltros.classList.remove("abierto");

            overlayFiltros.classList.remove("activo");

        }
    );

}