import p5 from 'p5';

import {
    libros,
    buscarGenero,
    buscarEstado,
    obtenerColorTexto
} from './biblioteca.js';


// Dimensiones de la estantería según el libro de estilo.
const grosorMinimo = 24;
const grosorMaximo = 54;
const paginasMinimas = 50;
const paginasMaximas = 1000;
const paginasDesconocidas = 250;

const separacionLibros = 3;
const radioLomo = 3;
const grosorBalda = 10;
const separacionBaldas = 180;
const margenEstanteria = 8;

let contenedor = document.getElementById('estanteria');
let bibliotecaVacia = document.getElementById('biblioteca-vacia');
let avisoSinResultados = document.getElementById('busqueda-sin-resultados');

// Una selección nula representa la biblioteca completa.
let seleccionLibros = null;
let paginaActual = 1;
let totalPaginas = 1;
let paginacion = document.getElementById('paginacion');
let indicadorPagina = document.getElementById('indicador-pagina');
let botonAnterior = document.getElementById('pagina-anterior');
let botonSiguiente = document.getElementById('pagina-siguiente');
let navegacion = document.getElementById('navegacion');

botonAnterior.addEventListener('click', function() {
    if (paginaActual > 1) {
        paginaActual--;
        actualizarEstanteria();
    }
});

botonSiguiente.addEventListener('click', function() {
    if (paginaActual < totalPaginas) {
        paginaActual++;
        actualizarEstanteria();
    }
});

function obtenerLibrosVisibles() {
    return seleccionLibros === null ? libros : seleccionLibros;
}

let instancia = null;
let estanteriaPreparada = false;

let accionSeleccionLibro = null;


// Registramos la función que se ejecutará al seleccionar un libro.
export function establecerSeleccionLibro(funcion) {

    accionSeleccionLibro = funcion;

}


// Creamos el sketch de p5.js en modo instancia.
function sketchEstanteria(p) {

    let fuenteLora;
    let posicionesLibros = [];
    let numeroBaldas = 0;


    // Esperamos a que se cargue la tipografía antes de dibujar.
    p.setup = async function() {

        try {

            fuenteLora = await p.loadFont(
                '/fonts/Lora-VariableFont_wght.ttf'
            );

        } catch (error) {

            console.error('Error al cargar Lora:', error);

            fuenteLora = 'Lora';

        }

        let lienzo = p.createCanvas(
            Math.max(1, contenedor.clientWidth),
            separacionBaldas
        );

        lienzo.style('display', 'block');

        // Limitamos la detección de pulsaciones al propio canvas.
        lienzo.mouseClicked(function(evento) {

            if (evento.button !== 0) {
                return;
            }

            seleccionarLibro(p.mouseX, p.mouseY);

        });

        p.textFont(fuenteLora);
        p.textSize(12);
        p.textAlign(p.CENTER, p.CENTER);

        // La estantería solo se redibuja cuando es necesario.
        p.noLoop();

        estanteriaPreparada = true;

    };


    // Calculamos el grosor a partir del número de páginas.
    function calcularGrosor(libro) {

        let paginas = libro.paginas;

        // Las 250 páginas son una referencia exclusivamente visual.
        if (paginas === null || paginas <= 0) {
            paginas = paginasDesconocidas;
        }

        paginas = p.constrain(
            paginas,
            paginasMinimas,
            paginasMaximas
        );

        return p.map(
            paginas,
            paginasMinimas,
            paginasMaximas,
            grosorMinimo,
            grosorMaximo
        );

    }


    // Recuperación de los colores asociados al libro.
    function obtenerColorGenero(libro) {

        let genero = buscarGenero(libro.generoPrincipal);

        if (genero !== null) {
            return genero.color;
        }

        return buscarGenero('Otros').color;

    }


    function obtenerColorEstado(libro) {

        let estado = buscarEstado(libro.estado);

        if (estado !== null) {
            return estado.color;
        }

        return buscarEstado('Pendiente').color;

    }


    // Distribuimos los libros de izquierda a derecha.
    function distribuirLibros(anchoDisponible) {

        posicionesLibros = [];

        let posicionX = margenEstanteria;
        let posicionBalda = separacionBaldas - grosorBalda;

        numeroBaldas = 1;

        let librosVisibles = obtenerLibrosVisibles();
        for (let i = 0; i < librosVisibles.length; i++) {

            let libro = librosVisibles[i];

            let grosor = calcularGrosor(libro);
            let altura = libro.alturaLomo;

            // Si el libro no cabe, continuamos en la siguiente balda.
            if (
                posicionX + grosor >
                anchoDisponible - margenEstanteria &&
                posicionX > margenEstanteria
            ) {

                posicionX = margenEstanteria;

                posicionBalda += separacionBaldas;

                numeroBaldas++;

            }

            // Restamos la altura para apoyar el libro sobre la balda.
            posicionesLibros.push({
                libro: libro,
                x: posicionX,
                y: posicionBalda - altura,
                ancho: grosor,
                alto: altura
            });

            posicionX += grosor + separacionLibros;

        }

    }


    // Calculamos las baldas que caben en la altura real de pantalla.
    function calcularBaldasPorPagina() {
        let inicioEstanteria = contenedor.getBoundingClientRect().top + window.scrollY;
        let altoDisponible = window.innerHeight - inicioEstanteria;

        // En móviles descontamos la navegación fija inferior.
        if (window.getComputedStyle(navegacion).position === 'fixed') {
            altoDisponible -= navegacion.offsetHeight;
        }

        let baldas = Math.max(1, Math.floor(altoDisponible / separacionBaldas));

        // Solo reservamos espacio para los controles si son necesarios.
        // Si hay muy poca altura, permitimos una balda y desplazamiento vertical.
        paginacion.hidden = numeroBaldas <= baldas;
        if (!paginacion.hidden) {
            let margen = parseFloat(window.getComputedStyle(paginacion).marginTop) || 0;
            altoDisponible -= paginacion.offsetHeight + margen;
            baldas = Math.max(1, Math.floor(altoDisponible / separacionBaldas));
        }
        return baldas;
    }


    // Seleccionamos baldas completas sin alterar el orden de los libros.
    function mostrarPagina() {
        let baldasPorPagina = calcularBaldasPorPagina();
        totalPaginas = Math.ceil(numeroBaldas / baldasPorPagina);
        paginaActual = Math.min(paginaActual, totalPaginas);

        let primeraBalda = (paginaActual - 1) * baldasPorPagina;
        let ultimaBalda = Math.min(primeraBalda + baldasPorPagina, numeroBaldas);
        let posicionesPagina = [];

        for (let i = 0; i < posicionesLibros.length; i++) {
            let posicion = posicionesLibros[i];
            let balda = Math.floor(posicion.y / separacionBaldas);
            if (balda >= primeraBalda && balda < ultimaBalda) {
                posicion.y -= primeraBalda * separacionBaldas;
                posicionesPagina.push(posicion);
            }
        }

        posicionesLibros = posicionesPagina;
        numeroBaldas = ultimaBalda - primeraBalda;
        paginacion.hidden = totalPaginas <= 1;
        indicadorPagina.textContent = paginaActual + ' / ' + totalPaginas;
        botonAnterior.disabled = paginaActual === 1;
        botonSiguiente.disabled = paginaActual === totalPaginas;
    }


    // Buscamos el libro situado en las coordenadas de la pulsación.
    function buscarLibroEnPosicion(x, y) {

        for (let i = 0; i < posicionesLibros.length; i++) {

            let posicion = posicionesLibros[i];

            // Comprobamos los cuatro límites del lomo.
            if (
                x >= posicion.x &&
                x < posicion.x + posicion.ancho &&
                y >= posicion.y &&
                y < posicion.y + posicion.alto
            ) {

                return posicion.libro;

            }

        }

        return null;

    }


    // Identificamos el libro seleccionado y comunicamos
    // la selección al módulo encargado de mostrar su ficha.
    function seleccionarLibro(x, y) {

        if (
            contenedor.hidden ||
            contenedor.clientWidth === 0 ||
            obtenerLibrosVisibles().length === 0
        ) {
            return;
        }

        let libroSeleccionado = buscarLibroEnPosicion(x, y);

        if (
            libroSeleccionado !== null &&
            typeof accionSeleccionLibro === 'function'
        ) {

            accionSeleccionLibro(libroSeleccionado);

        }

    }


    // Las baldas cambian de color según el tema seleccionado.
    function dibujarBaldas() {

        p.noStroke();

        // Recuperamos el color de la balda definido para el tema activo.
        let colorBalda = window.getComputedStyle(document.documentElement)
            .getPropertyValue('--color-balda').trim();
        p.fill(colorBalda);

        for (let i = 0; i < numeroBaldas; i++) {

            let posicionY =
                (i + 1) * separacionBaldas - grosorBalda;

            p.rect(
                0,
                posicionY,
                p.width,
                grosorBalda
            );

        }

    }


    // Abreviamos el título teniendo en cuenta su anchura real.
    function ajustarTitulo(titulo, espacioDisponible) {

        if (p.textWidth(titulo) <= espacioDisponible) {
            return titulo;
        }

        let tituloCorto = titulo;

        while (
            tituloCorto.length > 0 &&
            p.textWidth(tituloCorto + '…') > espacioDisponible
        ) {

            tituloCorto = tituloCorto.slice(0, -1);

        }

        return tituloCorto + '…';

    }


    // Rotamos únicamente las coordenadas del texto.
    function dibujarTitulo(posicion, colorTexto) {

        p.push();

        p.textFont(fuenteLora);
        p.textSize(12);
        p.textAlign(p.CENTER, p.CENTER);

        let espacioDisponible = posicion.alto - 42;

        let titulo = ajustarTitulo(
            posicion.libro.titulo,
            espacioDisponible
        );

        // Centramos el título en la anchura del lomo y en el
        // espacio comprendido entre las líneas decorativas.
        p.translate(
            posicion.x + posicion.ancho / 2,
            posicion.y + posicion.alto / 2 + 6
        );

        p.rotate(-p.HALF_PI);

        p.noStroke();
        p.fill(colorTexto);
        p.text(titulo, 0, 0);

        // Restauramos las coordenadas para dibujar el siguiente libro.
        p.pop();

    }


    // Representación gráfica del estado de lectura.
    function dibujarIndicador(posicion, colorTexto) {

        p.fill(obtenerColorEstado(posicion.libro));

        p.stroke(colorTexto);
        p.strokeWeight(0.7);

        p.rect(
            posicion.x + posicion.ancho / 2 - 5,
            posicion.y + 7,
            10,
            8
        );

        p.noStroke();

    }


    // Dibujamos un lomo a partir de los datos de su libro.
    function dibujarLibro(posicion) {

        let colorLomo = obtenerColorGenero(posicion.libro);
        let colorTexto = obtenerColorTexto(colorLomo);

        let x = posicion.x;
        let y = posicion.y;
        let ancho = posicion.ancho;
        let alto = posicion.alto;

        p.noStroke();
        p.fill(colorLomo);

        p.rect(x, y, ancho, alto, radioLomo);

        // Detalle lateral para sugerir el volumen del libro.
        p.fill(0, 35);

        p.rect(
            x + 1,
            y + 3,
            4,
            alto - 6,
            1
        );

        // Líneas decorativas superior e inferior.
        let colorLinea = p.color(colorTexto);

        colorLinea.setAlpha(110);

        p.stroke(colorLinea);
        p.strokeWeight(1);

        p.line(
            x + 7,
            y + 21,
            x + ancho - 4,
            y + 21
        );

        p.line(
            x + 7,
            y + alto - 10,
            x + ancho - 4,
            y + alto - 10
        );

        p.noStroke();

        dibujarIndicador(posicion, colorTexto);
        dibujarTitulo(posicion, colorTexto);

    }


    // Dibujamos la estantería utilizando los datos actuales.
    p.draw = function() {

        if (
            contenedor.hidden ||
            contenedor.clientWidth === 0 ||
            obtenerLibrosVisibles().length === 0
        ) {
            return;
        }

        let anchoDisponible = contenedor.clientWidth;

        distribuirLibros(anchoDisponible);
        mostrarPagina();

        let altoNecesario = numeroBaldas * separacionBaldas;

        // Adaptamos el canvas al número de baldas necesarias.
        if (
            p.width !== anchoDisponible ||
            p.height !== altoNecesario
        ) {

            p.resizeCanvas(
                anchoDisponible,
                altoNecesario,
                true
            );

        }

        // El fondo transparente permite conservar el color del CSS.
        p.clear();

        dibujarBaldas();

        for (let i = 0; i < posicionesLibros.length; i++) {

            dibujarLibro(posicionesLibros[i]);

        }

    };


    // Recalculamos las posiciones al cambiar el tamaño de pantalla.
    p.windowResized = function() {

        actualizarEstanteria();

    };

}


// Actualizamos la estantería conservando la selección de libros al redibujar.
export function actualizarEstanteria(seleccion = seleccionLibros, reiniciarPagina = false) {

    seleccionLibros = seleccion;
    if (reiniciarPagina) paginaActual = 1;
    let librosVisibles = obtenerLibrosVisibles();

    // Distinguimos una biblioteca vacía de una búsqueda o filtrado sin resultados.
    bibliotecaVacia.hidden = libros.length !== 0;
    avisoSinResultados.hidden = libros.length === 0 || librosVisibles.length !== 0;
    contenedor.hidden = librosVisibles.length === 0;

    if (contenedor.hidden) {
        paginacion.hidden = true;
        paginaActual = 1;
        totalPaginas = 1;
        return;
    }

    // No calculamos dimensiones si la pantalla no está visible.
    if (contenedor.clientWidth === 0) {
        return;
    }

    if (instancia === null) {

        instancia = new p5(sketchEstanteria, contenedor);

    } else if (estanteriaPreparada) {

        instancia.redraw();

    }

}