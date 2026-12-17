import './style.css';

import {
    libros, preferencias, estadosLectura, generos, formatos,
    buscarGenero, buscarEstado, crearLibro, obtenerColorTexto
} from './biblioteca.js';

import {
    cargarAlmacenamiento, inicializarBiblioteca,
    guardarPreferencias, guardarLibros
} from './almacenamiento.js';

import {
    actualizarEstanteria, establecerSeleccionLibro
} from './estanteria.js';

import {
    capturarPortada, guardarPortada, recuperarPortada, eliminarPortada, liberarUrlPortada
} from './portadas.js';

// Pantallas principales de la aplicación.
const pantallas = ['biblioteca', 'lecturas', 'estadisticas', 'configuracion'];
let guardandoLibro = false;
let eliminandoLibro = false;
let almacenamientoDisponible = false;
let libroSeleccionado = null;
let libroEnEdicion = null;
let valoresInicialesFormulario = [];
let destinoPendiente = null;
let capturandoPortada = false;
let fotoPortadaPendiente = null;
let rutaPortadaOriginal = '';
let urlPortadaOriginal = '';
let portadaRetirada = false;
let solicitudPortadaFormulario = 0;

// NOTIFICACIONES GENERALES DE LA APLICACIÓN
let notificacion = document.getElementById('notificacion');
let iconoNotificacion = document.getElementById('icono-notificacion');
let mensajeNotificacion = document.getElementById('mensaje-notificacion');
let botonCerrarNotificacion = document.getElementById('cerrar-notificacion');
let temporizadorNotificacion = null;

// Cancelamos el temporizador al cerrar o sustituir un aviso.
function cancelarTemporizadorNotificacion() {
    if (temporizadorNotificacion !== null) {
        clearTimeout(temporizadorNotificacion);
        temporizadorNotificacion = null;
    }
}

function cerrarNotificacion() {
    cancelarTemporizadorNotificacion();
    notificacion.hidden = true;
    mensajeNotificacion.textContent = '';
}

// Los mensajes de éxito desaparecen a los tres segundos.
// Los errores permanecen visibles hasta su cierre manual.
function mostrarNotificacion(mensaje, tipo = 'exito') {
    cancelarTemporizadorNotificacion();

    notificacion.setAttribute('data-tipo', tipo);

    if (tipo === 'error') {
        iconoNotificacion.src = import.meta.env.BASE_URL + 'icons/circle-exclamation-point.svg';
        mensajeNotificacion.setAttribute('role', 'alert');
        mensajeNotificacion.setAttribute('aria-live', 'assertive');
    } else {
        iconoNotificacion.src = import.meta.env.BASE_URL + 'icons/circle-check.svg';
        mensajeNotificacion.setAttribute('role', 'status');
        mensajeNotificacion.setAttribute('aria-live', 'polite');
    }

    notificacion.hidden = false;
    mensajeNotificacion.textContent = mensaje;

    if (tipo === 'exito') {
        temporizadorNotificacion = setTimeout(function() {
            cerrarNotificacion();
        }, 3000);
    }
}

botonCerrarNotificacion.addEventListener('click', function() {
    cerrarNotificacion();
});


// Buscador y contador de libros de la biblioteca.
let contadorLibros = document.getElementById('contador-libros');
let campoBusqueda = document.getElementById('buscar-libro');
let botonLimpiarBusqueda = document.getElementById('limpiar-busqueda');

function actualizarContadorLibros(totalResultados = libros.length, hayConsultaOFiltros = false) {
    let total = libros.length;

    if (hayConsultaOFiltros) {
        contadorLibros.textContent = totalResultados + ' de ' + total + (total === 1 ? ' libro' : ' libros');
    } else if (total === 1) {
        contadorLibros.textContent = '1 libro en tu biblioteca';
    } else {
        contadorLibros.textContent = total + ' libros en tu biblioteca';
    }
}

// Comparamos los textos sin distinguir mayúsculas ni tildes.
function normalizarBusqueda(texto) {
    return (texto || '').trim().toLowerCase().normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

// Filtros de la biblioteca: se mantienen mientras la aplicación está abierta.
let filtroGenero = '';
let filtroEstado = '';
let filtroFavoritos = false;
let modalFiltros = document.getElementById('modal-filtros');
let campoFiltroGenero = document.getElementById('filtro-genero');
let campoFiltroEstado = document.getElementById('filtro-estado');
let campoFiltroFavoritos = document.getElementById('filtro-favoritos');
let botonFiltros = document.getElementById('filtrar-libros');
let modalOrden = document.getElementById('modal-orden');
let campoOrden = document.getElementById('criterio-orden');
let campoSentido = document.getElementById('sentido-orden');

// Obtenemos el dato correspondiente al criterio seleccionado.
function valorOrdenacion(libro) {
    switch (preferencias.ordenacion) {
        case 'autor': return libro.autor;
        case 'genero': return libro.generoPrincipal;
        case 'anio': return libro.anioPublicacion;
        case 'incorporacion': return libro.id;
        case 'paginas': return libro.paginas;
        case 'valoracion': return libro.valoracion || null;
        default: return libro.titulo;
    }
}

// Los datos desconocidos quedan al final, independientemente del sentido.
function compararLibros(a, b) {
    let valorA = valorOrdenacion(a);
    let valorB = valorOrdenacion(b);
    let faltaA = valorA === null || valorA === undefined || valorA === '';
    let faltaB = valorB === null || valorB === undefined || valorB === '';

    if (faltaA && faltaB) return a.id - b.id;
    if (faltaA) return 1;
    if (faltaB) return -1;

    let comparacion;
    if (typeof valorA === 'string') {
        comparacion = valorA.localeCompare(valorB, 'es', { sensitivity: 'base' });
    } else {
        comparacion = valorA - valorB;
    }

    if (comparacion === 0) return a.id - b.id;
    if (preferencias.sentidoOrden === 'descendente') return -comparacion;
    return comparacion;
}

// Combinamos la búsqueda y los filtros, y ordenamos los resultados sin modificar la biblioteca original.
function actualizarResultadosBiblioteca(reiniciarPagina = false) {
    let consulta = normalizarBusqueda(campoBusqueda.value);
    botonLimpiarBusqueda.hidden = campoBusqueda.value === '';
    let hayFiltros = filtroGenero !== '' || filtroEstado !== '' || filtroFavoritos;
    botonFiltros.classList.toggle('activo', hayFiltros);
    botonFiltros.setAttribute('aria-pressed', String(hayFiltros));

    let resultados = [];
    for (let i = 0; i < libros.length; i++) {
        let libro = libros[i];

        let coincideBusqueda = consulta === '' ||
            normalizarBusqueda(libro.titulo).includes(consulta) ||
            normalizarBusqueda(libro.autor).includes(consulta) ||
            normalizarBusqueda(libro.editorial).includes(consulta);
        let coincideGenero = filtroGenero === '' ||
            libro.generoPrincipal === filtroGenero ||
            libro.generosAdicionales.includes(filtroGenero);
        let coincideEstado = filtroEstado === '' || libro.estado === filtroEstado;
        let coincideFavorito = !filtroFavoritos || libro.favorito;

        if (coincideBusqueda && coincideGenero && coincideEstado && coincideFavorito) {
            resultados.push(libro);
        }
    }

    resultados.sort(compararLibros);
    actualizarContadorLibros(resultados.length, consulta !== '' || hayFiltros);
    actualizarEstanteria(resultados, reiniciarPagina);
}

// Las opciones se recuperan del catálogo de géneros y estados.
function cargarOpcionesFiltro(campo, elementos, etiqueta) {
    campo.textContent = '';
    let opcion = document.createElement('option');
    opcion.value = '';
    opcion.textContent = etiqueta;
    campo.appendChild(opcion);

    for (let i = 0; i < elementos.length; i++) {
        let opcion = document.createElement('option');
        opcion.value = elementos[i].nombre;
        opcion.textContent = elementos[i].nombre;
        campo.appendChild(opcion);
    }
}

botonFiltros.addEventListener('click', function() {
    cargarOpcionesFiltro(campoFiltroGenero, generos, 'Todos los géneros');
    cargarOpcionesFiltro(campoFiltroEstado, estadosLectura, 'Todos los estados');
    campoFiltroGenero.value = filtroGenero;
    campoFiltroEstado.value = filtroEstado;
    campoFiltroFavoritos.checked = filtroFavoritos;
    modalFiltros.showModal();
});

document.getElementById('aplicar-filtros').addEventListener('click', function() {
    filtroGenero = campoFiltroGenero.value;
    filtroEstado = campoFiltroEstado.value;
    filtroFavoritos = campoFiltroFavoritos.checked;
    modalFiltros.close();
    actualizarResultadosBiblioteca(true);
});

document.getElementById('limpiar-filtros').addEventListener('click', function() {
    filtroGenero = '';
    filtroEstado = '';
    filtroFavoritos = false;
    modalFiltros.close();
    actualizarResultadosBiblioteca(true);
});

document.getElementById('cancelar-filtros').addEventListener('click', function() {
    modalFiltros.close();
});

document.getElementById('ordenar-libros').addEventListener('click', function() {
    campoOrden.value = preferencias.ordenacion;
    campoSentido.value = preferencias.sentidoOrden;
    modalOrden.showModal();
});

document.getElementById('cancelar-orden').addEventListener('click', function() {
    modalOrden.close();
});

document.getElementById('aplicar-orden').addEventListener('click', async function() {
    preferencias.ordenacion = campoOrden.value;
    preferencias.sentidoOrden = campoSentido.value;
    modalOrden.close();
    actualizarResultadosBiblioteca(true);

    if (!almacenamientoDisponible || !(await guardarPreferencias())) {
        mostrarNotificacion('No se ha podido conservar la ordenación seleccionada.', 'error');
    }
});

// Actualizamos la representación mientras se escribe o se borra la consulta.
campoBusqueda.addEventListener('input', function() {
    actualizarResultadosBiblioteca(true);
});
botonLimpiarBusqueda.addEventListener('click', function() {
    campoBusqueda.value = '';
    actualizarResultadosBiblioteca(true);
    campoBusqueda.focus();
});

// Navegación entre las pantallas principales.
function mostrarPantalla(pantallaSeleccionada) {
    if (guardandoLibro || eliminandoLibro || capturandoPortada) {
        return;
    }
    liberarPortadasLecturas();
    restablecerPortadaFormulario();
    restablecerPortadaFicha();
    document.getElementById('formulario-libro').hidden = true;
    document.getElementById('ficha-libro').hidden = true;
    libroSeleccionado = null;
    libroEnEdicion = null;
    for (let i = 0; i < pantallas.length; i++) {
        let nombrePantalla = pantallas[i];
        let pantalla = document.getElementById(nombrePantalla);
        let boton = document.getElementById('nav-' + nombrePantalla);
        if (nombrePantalla === pantallaSeleccionada) {
            pantalla.hidden = false;
            boton.classList.add('activo');
            boton.setAttribute('aria-current', 'page');
        } else {
            pantalla.hidden = true;
            boton.classList.remove('activo');
            boton.removeAttribute('aria-current');
        }
    }
    if (pantallaSeleccionada === 'biblioteca') {
        actualizarResultadosBiblioteca();
    }
    if (pantallaSeleccionada === 'lecturas') {
        actualizarLecturas();
    }
    if (pantallaSeleccionada === 'estadisticas') {
        actualizarEstadisticas();
    }
    window.scrollTo(0, 0);
}

// La navegación comprueba si existen cambios pendientes.
for (let i = 0; i < pantallas.length; i++) {
    let nombrePantalla = pantallas[i];
    let botonPrincipal = document.getElementById('nav-' + nombrePantalla);
    let botonPie = document.getElementById('pie-' + nombrePantalla);
    botonPrincipal.addEventListener('click', function() {
        solicitarSalidaFormulario(nombrePantalla);
    });
    botonPie.addEventListener('click', function() {
        solicitarSalidaFormulario(nombrePantalla);
    });
}
let botonInicio = document.getElementById('inicio');
botonInicio.addEventListener('click', function() {
    solicitarSalidaFormulario('biblioteca');
});

// Configuración de la apariencia de la aplicación.
let botonClaro = document.getElementById('tema-claro');
let botonOscuro = document.getElementById('tema-oscuro');
let logo = document.getElementById('logo');
let logoHorizontal = document.getElementById('logo-horizontal');
let logoPie = document.getElementById('logo-pie');
let indicadorClaro = botonClaro.querySelector('.indicador-tema');
let indicadorOscuro = botonOscuro.querySelector('.indicador-tema');

function cambiarTema(temaSeleccionado) {
    preferencias.tema = temaSeleccionado;
    document.documentElement.setAttribute('data-tema', temaSeleccionado);
    if (temaSeleccionado === 'oscuro') {
        logo.src = import.meta.env.BASE_URL + 'images/modo_oscuro.png';
        logoHorizontal.srcset = import.meta.env.BASE_URL + 'images/modo_oscuro_horizontal.png';
        logoPie.src = import.meta.env.BASE_URL + 'images/modo_oscuro_horizontal.png';
        botonOscuro.classList.add('activo');
        botonClaro.classList.remove('activo');
        botonOscuro.setAttribute('aria-pressed', 'true');
        botonClaro.setAttribute('aria-pressed', 'false');
        indicadorOscuro.hidden = false;
        indicadorClaro.hidden = true;
    } else {
        logo.src = import.meta.env.BASE_URL + 'images/logo.png';
        logoHorizontal.srcset = import.meta.env.BASE_URL + 'images/logo_horizontal.png';
        logoPie.src = import.meta.env.BASE_URL + 'images/logo_horizontal.png';
        botonClaro.classList.add('activo');
        botonOscuro.classList.remove('activo');
        botonClaro.setAttribute('aria-pressed', 'true');
        botonOscuro.setAttribute('aria-pressed', 'false');
        indicadorClaro.hidden = false;
        indicadorOscuro.hidden = true;
    }
    actualizarEstanteria();
}

async function seleccionarTema(temaSeleccionado) {
    cambiarTema(temaSeleccionado);
    if (!almacenamientoDisponible) return;
    let guardado = await guardarPreferencias();
    if (!guardado) {
        console.error('No se ha podido conservar el tema seleccionado.');
        mostrarNotificacion('No se ha podido conservar el tema seleccionado.', 'error');
    }
}

// Leyendas de los estados de lectura y los géneros.
let leyendaEstados = document.getElementById('leyenda-estados');
let listaGeneros = document.getElementById('lista-generos');
let modalGeneros = document.getElementById('modal-generos');
let abrirGeneros = document.getElementById('abrir-generos');
let cerrarGenerosIcono = document.getElementById('cerrar-generos-icono');
let cerrarGeneros = document.getElementById('cerrar-generos');

function generarLeyenda(contenedor, elementos) {
    contenedor.textContent = '';
    for (let i = 0; i < elementos.length; i++) {
        let elemento = document.createElement('div');
        elemento.classList.add('elemento-leyenda');
        let muestra = document.createElement('span');
        muestra.classList.add('muestra-color');
        muestra.style.backgroundColor = elementos[i].color;
        muestra.setAttribute('aria-hidden', 'true');
        let nombre = document.createElement('span');
        nombre.textContent = elementos[i].nombre;
        elemento.appendChild(muestra);
        elemento.appendChild(nombre);
        contenedor.appendChild(elemento);
    }
}
abrirGeneros.addEventListener('click', function() {
    modalGeneros.showModal();
});
cerrarGenerosIcono.addEventListener('click', function() {
    modalGeneros.close();
});
cerrarGeneros.addEventListener('click', function() {
    modalGeneros.close();
});

// FICHA INDIVIDUAL DEL LIBRO
let pantallaFicha = document.getElementById('ficha-libro');
let botonVolverFicha = document.getElementById('volver-ficha');
let botonEditarLibro = document.getElementById('editar-libro');
let botonEliminarLibro = document.getElementById('eliminar-libro');
let fichaPortada = document.getElementById('ficha-portada');
let fichaPortadaTitulo = document.getElementById('ficha-portada-titulo');
let fichaPortadaAutor = document.getElementById('ficha-portada-autor');
let iconoPortadaFicha = document.getElementById('icono-portada-ficha');
let fotoPortadaFicha = document.getElementById('foto-portada-ficha');
let solicitudPortadaFicha = 0;
let fichaTitulo = document.getElementById('ficha-titulo');
let fichaAutor = document.getElementById('ficha-autor');
let fichaFavorito = document.getElementById('ficha-favorito');
let fichaValoracion = document.getElementById('ficha-valoracion');
let fichaEstado = document.getElementById('ficha-estado');
let fichaEstadoIcono = document.getElementById('ficha-estado-icono');
let fichaEstadoTexto = document.getElementById('ficha-estado-texto');
let fichaResumenBibliografico = document.getElementById('ficha-resumen-bibliografico');
let fichaEditorial = document.getElementById('ficha-editorial');
let fichaAnio = document.getElementById('ficha-anio');
let fichaPaginas = document.getElementById('ficha-paginas');
let fichaFormato = document.getElementById('ficha-formato');
let fichaGenero = document.getElementById('ficha-genero');
let fichaGenerosAdicionales = document.getElementById('ficha-generos-adicionales');
let fichaSinopsis = document.getElementById('ficha-sinopsis');
let fichaProgreso = document.getElementById('ficha-progreso');
let fichaPorcentaje = document.getElementById('ficha-porcentaje');
let fichaPaginasLeidas = document.getElementById('ficha-paginas-leidas');
let fichaFechaInicio = document.getElementById('ficha-fecha-inicio');
let fichaFechaFin = document.getElementById('ficha-fecha-fin');
let textoNotasLibro = document.getElementById('texto-notas-libro');

// Variantes rellenas de los iconos de Lucide.
const estrellaRellena = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="black" stroke="black" stroke-width="2" stroke-linejoin="round"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a.53.53 0 0 0 .4.29l5.164.75a.53.53 0 0 1 .294.904l-3.737 3.643a.53.53 0 0 0-.153.469l.882 5.143a.53.53 0 0 1-.77.559l-4.62-2.428a.53.53 0 0 0-.493 0l-4.62 2.428a.53.53 0 0 1-.77-.559l.882-5.143a.53.53 0 0 0-.153-.469L3.354 8.918a.53.53 0 0 1 .294-.904l5.164-.75a.53.53 0 0 0 .4-.29z"/></svg>'
);
const corazonRelleno = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="black" stroke="black" stroke-width="2" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>'
);

function mostrarDato(valor) {
    if (valor === null || valor === undefined || valor === '') {
        return 'No indicado';
    }
    return valor;
}

// Evitamos mostrar el 100 % antes de completar la lectura.
function porcentajeVisible(porcentaje) {
    if (porcentaje < 100) return Math.min(99, Math.round(porcentaje));
    return 100;
}

// Presentación de las fechas en formato día/mes/año.
function mostrarFecha(fecha) {
    if (!fecha) {
        return 'No indicada';
    }
    let partesFecha = fecha.slice(0, 10).split('-');
    if (partesFecha.length === 3) {
        return partesFecha[2] + '/' + partesFecha[1] + '/' + partesFecha[0];
    }
    return fecha;
}

// Liberamos la imagen anterior e invalidamos las recuperaciones pendientes.
function restablecerPortadaFicha() {
    solicitudPortadaFicha++;
    liberarUrlPortada(fotoPortadaFicha.getAttribute('src'));
    fotoPortadaFicha.hidden = true;
    fotoPortadaFicha.removeAttribute('src');
    fichaPortadaTitulo.hidden = false;
    fichaPortadaAutor.hidden = false;
    iconoPortadaFicha.hidden = false;
}

// La portada genérica permanece visible hasta que se carga la fotografía.
fotoPortadaFicha.addEventListener('load', function() {
    if (!pantallaFicha.hidden && fotoPortadaFicha.hasAttribute('src') &&
        fotoPortadaFicha.complete && fotoPortadaFicha.naturalWidth > 0) {
        fotoPortadaFicha.hidden = false;
        fichaPortadaTitulo.hidden = true;
        fichaPortadaAutor.hidden = true;
        iconoPortadaFicha.hidden = true;
    }
});

fotoPortadaFicha.addEventListener('error', function() {
    if (!pantallaFicha.hidden && fotoPortadaFicha.hasAttribute('src') &&
        fotoPortadaFicha.complete && fotoPortadaFicha.naturalWidth === 0) {
        console.error('No se ha podido visualizar la portada almacenada.');
        restablecerPortadaFicha();
    }
});

// Generamos la portada a partir del género principal y recuperamos la foto si existe.
async function mostrarPortadaFicha(libro) {
    restablecerPortadaFicha();
    let solicitud = solicitudPortadaFicha;
    let genero = buscarGenero(libro.generoPrincipal);
    if (genero === null) {
        genero = buscarGenero('Otros');
    }
    let colorFondo = genero.color;
    let colorTexto = obtenerColorTexto(colorFondo);
    fichaPortadaTitulo.textContent = libro.titulo;
    fichaPortadaAutor.textContent = libro.autor;
    fichaPortada.style.setProperty('--color-portada', colorFondo);
    fichaPortada.style.setProperty('--color-texto-portada', colorTexto);
    if (colorTexto === '#FFFFFF') {
        fichaPortada.style.setProperty('--filtro-icono-portada', 'brightness(0) invert(1)');
    } else {
        fichaPortada.style.setProperty('--filtro-icono-portada', 'brightness(0)');
    }
    if (!libro.portada) {
        return;
    }
    try {
        let url = await recuperarPortada(libro.portada);
        // Una recuperación tardía no debe modificar una ficha distinta.
        if (solicitud !== solicitudPortadaFicha || libroSeleccionado !== libro || pantallaFicha.hidden) {
            liberarUrlPortada(url);
            return;
        }
        fotoPortadaFicha.src = url;
    } catch (error) {
        if (solicitud === solicitudPortadaFicha) {
            console.error('No se ha podido recuperar la portada almacenada:', error);
        }
    }
}

function mostrarValoracionFicha(libro) {
    let estrellas = fichaValoracion.querySelectorAll('img');
    for (let i = 0; i < estrellas.length; i++) {
        if (i < libro.valoracion) {
            estrellas[i].src = estrellaRellena;
            estrellas[i].classList.add('activa');
        } else {
            estrellas[i].src = import.meta.env.BASE_URL + 'icons/star.svg';
            estrellas[i].classList.remove('activa');
        }
    }
    if (libro.valoracion > 0) {
        fichaValoracion.setAttribute('aria-label', 'Valoración: ' + libro.valoracion + ' de 5 estrellas');
    } else {
        fichaValoracion.setAttribute('aria-label', 'Sin valorar');
    }
}
// Consulta del diario: no modificamos ni guardamos sus contenidos.
let modalNotas = document.getElementById('modal-notas');
let modalResena = document.getElementById('modal-resena');

document.getElementById('notas-libro').addEventListener('click', function() {
    if (libroSeleccionado === null) return;

    document.getElementById('titulo-libro-notas').textContent = libroSeleccionado.titulo;
    let lista = document.getElementById('lista-notas');
    lista.textContent = '';
    let notas = libroSeleccionado.notas.slice();
    notas.sort(function(a, b) {
        // Las fechas vacías quedan al final.
        if (a.fecha !== b.fecha) return a.fecha > b.fecha ? -1 : 1;
        return b.id - a.id;
    });
    document.getElementById('contador-notas').textContent =
        notas.length + (notas.length === 1 ? ' nota' : ' notas');
    document.getElementById('sin-notas').hidden = notas.length !== 0;

    for (let i = 0; i < notas.length; i++) {
        let nota = notas[i];
        let tarjeta = document.createElement('li');
        let datos = document.createElement('p');
        datos.className = 'datos-nota';
        let informacion = [];
        if (nota.fecha) informacion.push(mostrarFecha(nota.fecha));
        if (nota.pagina !== null) informacion.push('Página ' + nota.pagina);
        datos.textContent = informacion.join(' · ');
        datos.hidden = informacion.length === 0;

        let texto = document.createElement('p');
        texto.className = 'contenido-diario';
        texto.textContent = nota.texto;
        tarjeta.appendChild(datos);
        tarjeta.appendChild(texto);
        lista.appendChild(tarjeta);
    }
    modalNotas.showModal();
});

document.getElementById('cerrar-notas').addEventListener('click', function() {
    modalNotas.close();
});

document.getElementById('resena-libro').addEventListener('click', function() {
    if (libroSeleccionado === null) return;

    document.getElementById('titulo-libro-resena').textContent = libroSeleccionado.titulo;
    let valoracion = libroSeleccionado.valoracion;
    let grupoEstrellas = document.getElementById('valoracion-resena');
    let estrellas = grupoEstrellas.querySelectorAll('img');
    for (let i = 0; i < estrellas.length; i++) {
        estrellas[i].src = i < valoracion ? estrellaRellena : import.meta.env.BASE_URL + 'icons/star.svg';
        estrellas[i].classList.toggle('activa', i < valoracion);
    }
    let mensajeValoracion = valoracion > 0 ? valoracion + ' de 5 estrellas' : 'Sin valorar';
    grupoEstrellas.setAttribute('aria-label', mensajeValoracion);
    document.getElementById('texto-valoracion-resena').textContent = mensajeValoracion;
    let texto = libroSeleccionado.resena;
    document.getElementById('contenido-resena').textContent =
        texto.trim() === '' ? 'Sin reseña registrada.' : texto;
    modalResena.showModal();
});

document.getElementById('cerrar-resena').addEventListener('click', function() {
    modalResena.close();
});

function mostrarFavoritoFicha(libro) {
    let iconoFavorito = fichaFavorito.querySelector('img');
    if (libro.favorito) {
        iconoFavorito.src = corazonRelleno;
        fichaFavorito.classList.add('activo');
        fichaFavorito.setAttribute('aria-label', 'Libro favorito');
    } else {
        iconoFavorito.src = import.meta.env.BASE_URL + 'icons/heart.svg';
        fichaFavorito.classList.remove('activo');
        fichaFavorito.setAttribute('aria-label', 'No marcado como favorito');
    }
}
function mostrarEstadoFicha(libro) {
    let estado = buscarEstado(libro.estado);
    if (estado === null) {
        estado = buscarEstado('Pendiente');
    }
    fichaEstado.setAttribute('data-estado', estado.nombre);
    fichaEstadoTexto.textContent = estado.nombre;
    fichaEstadoIcono.src = import.meta.env.BASE_URL + 'icons/' + estado.icono;
    fichaProgreso.style.setProperty('--color-progreso', estado.color);
}
function mostrarProgresoFicha(libro) {
    let porcentaje = Number(libro.porcentajeLeido);
    if (!Number.isFinite(porcentaje)) {
        porcentaje = 0;
    }
    porcentaje = Math.max(0, Math.min(100, porcentaje));
    fichaProgreso.value = porcentaje;
    fichaPorcentaje.textContent = porcentajeVisible(porcentaje) + ' %';
    if (libro.paginas !== null && libro.paginas > 0) {
        fichaPaginasLeidas.hidden = false;
        fichaPaginasLeidas.textContent = libro.paginasLeidas + ' de ' + libro.paginas + ' páginas';
    } else {
        fichaPaginasLeidas.textContent = '';
        fichaPaginasLeidas.hidden = true;
    }
    fichaFechaInicio.textContent = mostrarFecha(libro.fechaInicio);
    fichaFechaFin.textContent = mostrarFecha(libro.fechaFin);
}

// Introducimos los datos bibliográficos en la ficha.
function cargarDatosFicha(libro) {
    fichaTitulo.textContent = libro.titulo;
    fichaAutor.textContent = libro.autor;
    fichaEditorial.textContent = mostrarDato(libro.editorial);
    fichaAnio.textContent = mostrarDato(libro.anioPublicacion);
    fichaPaginas.textContent = mostrarDato(libro.paginas);
    fichaFormato.textContent = mostrarDato(libro.formato);
    fichaGenero.textContent = libro.generoPrincipal;
    if (libro.generosAdicionales.length > 0) {
        fichaGenerosAdicionales.textContent = libro.generosAdicionales.join(', ');
    } else {
        fichaGenerosAdicionales.textContent = 'Ninguno';
    }
    let resumen = [];
    if (libro.formato !== '') {
        resumen.push(libro.formato);
    }
    if (libro.paginas !== null && libro.paginas > 0) {
        resumen.push(libro.paginas + ' páginas');
    }
    fichaResumenBibliografico.textContent = resumen.join(' · ');
    if (libro.sinopsis !== '') {
        fichaSinopsis.textContent = libro.sinopsis;
    } else {
        fichaSinopsis.textContent = 'Sin sinopsis registrada.';
    }
    textoNotasLibro.textContent = 'Notas (' + libro.notas.length + ')';
    mostrarPortadaFicha(libro);
    mostrarValoracionFicha(libro);
    mostrarFavoritoFicha(libro);
    mostrarEstadoFicha(libro);
    mostrarProgresoFicha(libro);
}
function abrirFichaLibro(libro) {
    if (guardandoLibro || eliminandoLibro) {
        return;
    }
    if (!document.getElementById('lecturas').hidden) {
        origenFicha = 'lecturas';
    } else if (!document.getElementById('biblioteca').hidden) {
        origenFicha = 'biblioteca';
    }
    liberarPortadasLecturas();
    botonVolverFicha.setAttribute('aria-label', origenFicha === 'lecturas' ? 'Volver a Mis lecturas' : 'Volver a Mi biblioteca');
    libroSeleccionado = libro;
    libroEnEdicion = null;
    cargarDatosFicha(libroSeleccionado);
    for (let i = 0; i < pantallas.length; i++) {
        let pantalla = document.getElementById(pantallas[i]);
        pantalla.hidden = true;
    }
    document.getElementById('formulario-libro').hidden = true;
    pantallaFicha.hidden = false;
    window.scrollTo(0, 0);
}
botonVolverFicha.addEventListener('click', function() {
    mostrarPantalla(origenFicha);
});
establecerSeleccionLibro(abrirFichaLibro);

// Una portada solo se elimina cuando ningún libro conserva su ruta.
async function eliminarPortadaSinReferencias(ruta) {
    if (!ruta) {
        return;
    }
    for (let i = 0; i < libros.length; i++) {
        if (libros[i].portada === ruta) {
            return;
        }
    }
    try {
        await eliminarPortada(ruta);
    } catch (error) {
        // El fallo de limpieza no deshace una operación ya guardada.
        console.error('No se ha podido eliminar el archivo de portada:', error);
    }
}

// ELIMINACIÓN DE LIBROS
let modalEliminarLibro = document.getElementById('modal-eliminar-libro');
let nombreLibroEliminar = document.getElementById('nombre-libro-eliminar');
let botonCerrarEliminar = document.getElementById('cerrar-eliminar-icono');
let botonCancelarEliminar = document.getElementById('cancelar-eliminar-libro');
let botonConfirmarEliminar = document.getElementById('confirmar-eliminar-libro');
let textoConfirmarEliminar = document.getElementById('texto-confirmar-eliminar');
let errorEliminarLibro = document.getElementById('error-eliminar-libro');

function limpiarErrorEliminacion() {
    errorEliminarLibro.textContent = '';
    errorEliminarLibro.hidden = true;
}
function mostrarErrorEliminacion(mensaje) {
    errorEliminarLibro.textContent = mensaje;
    errorEliminarLibro.hidden = false;
}
function abrirConfirmacionEliminar() {
    if (libroSeleccionado === null || guardandoLibro || eliminandoLibro || modalEliminarLibro.open) {
        return;
    }
    limpiarErrorEliminacion();
    nombreLibroEliminar.textContent = libroSeleccionado.titulo;
    modalEliminarLibro.showModal();
}
function cerrarConfirmacionEliminar() {
    if (eliminandoLibro) {
        return;
    }
    modalEliminarLibro.close();
}
function buscarPosicionLibro(idLibro) {
    for (let i = 0; i < libros.length; i++) {
        if (libros[i].id === idLibro) {
            return i;
        }
    }
    return -1;
}
function cambiarEstadoEliminacion(estado) {
    eliminandoLibro = estado;
    botonCerrarEliminar.disabled = estado;
    botonCancelarEliminar.disabled = estado;
    botonConfirmarEliminar.disabled = estado;
    if (estado) {
        textoConfirmarEliminar.textContent = 'Eliminando...';
    } else {
        textoConfirmarEliminar.textContent = 'Eliminar';
    }
}
async function eliminarLibroSeleccionado() {
    if (eliminandoLibro || guardandoLibro || libroSeleccionado === null || !modalEliminarLibro.open) {
        return;
    }
    limpiarErrorEliminacion();
    if (!almacenamientoDisponible) {
        mostrarErrorEliminacion('El almacenamiento no está disponible. Reinicia la aplicación.');
        return;
    }
    let posicion = buscarPosicionLibro(libroSeleccionado.id);
    if (posicion === -1) {
        mostrarErrorEliminacion('No se ha encontrado el libro en la biblioteca.');
        return;
    }
    // Conservamos el objeto antes de eliminarlo del array.
    let libroEliminado = libros[posicion];
    cambiarEstadoEliminacion(true);
    libros.splice(posicion, 1);
    let guardado = await guardarLibros();
    if (!guardado) {
        libros.splice(posicion, 0, libroEliminado);
        cambiarEstadoEliminacion(false);
        mostrarErrorEliminacion('No se ha podido eliminar el libro. Inténtalo de nuevo.');
        return;
    }
    // El archivo se retira después de confirmar la eliminación del libro.
    await eliminarPortadaSinReferencias(libroEliminado.portada);
    cambiarEstadoEliminacion(false);
    modalEliminarLibro.close();
    mostrarPantalla(origenFicha);
    mostrarNotificacion('Libro eliminado correctamente.');
}
botonEliminarLibro.addEventListener('click', function() {
    abrirConfirmacionEliminar();
});
botonCerrarEliminar.addEventListener('click', function() {
    cerrarConfirmacionEliminar();
});
botonCancelarEliminar.addEventListener('click', function() {
    cerrarConfirmacionEliminar();
});
botonConfirmarEliminar.addEventListener('click', function() {
    eliminarLibroSeleccionado();
});
modalEliminarLibro.addEventListener('cancel', function(evento) {
    if (eliminandoLibro) {
        evento.preventDefault();
    }
});

// FORMULARIO DE CREACIÓN Y EDICIÓN DE LIBROS
let pantallaFormulario = document.getElementById('formulario-libro');
let formularioLibro = document.getElementById('datos-libro');
let tituloFormulario = document.getElementById('titulo-formulario');
let botonAnadirLibro = document.getElementById('anadir-libro');
let botonPrimerLibro = document.getElementById('anadir-primer-libro');
let botonVolverFormulario = document.getElementById('volver-formulario');
let botonCancelarFormulario = document.getElementById('cancelar-formulario');
let botonFavorito = document.getElementById('favorito-formulario');
let botonGuardarLibro = document.getElementById('guardar-libro');
let textoGuardarLibro = document.getElementById('texto-guardar-libro');
let campoTitulo = document.getElementById('libro-titulo');
let campoAutor = document.getElementById('libro-autor');
let campoEditorial = document.getElementById('libro-editorial');
let campoAnio = document.getElementById('libro-anio');
let campoPaginas = document.getElementById('libro-paginas');
let campoFormato = document.getElementById('libro-formato');
let campoGenero = document.getElementById('libro-genero');
let campoSinopsis = document.getElementById('libro-sinopsis');
let selectorGenerosAdicionales = document.getElementById('selector-generos-adicionales');
let listaGenerosAdicionales = document.getElementById('libro-generos-adicionales');
let errorFormulario = document.getElementById('error-formulario');

// CAPTURA Y PREVISUALIZACIÓN DE PORTADAS
let fotoPortadaFormulario = document.getElementById('foto-portada-formulario');
let iconoPortadaFormulario = document.getElementById('icono-portada-formulario');
let textoPortadaFormulario = document.getElementById('texto-portada-formulario');
let botonFotografiarPortada = document.getElementById('fotografiar-portada');
let textoFotografiarPortada = document.getElementById('texto-fotografiar-portada');
let botonQuitarPortada = document.getElementById('quitar-portada');

// Distinguimos la portada almacenada de la fotografía pendiente de guardar.
function actualizarPortadaFormulario() {
    let tieneFoto = fotoPortadaPendiente !== null ||
        (rutaPortadaOriginal !== '' && !portadaRetirada);
    let url = '';

    if (fotoPortadaPendiente !== null) {
        url = fotoPortadaPendiente.webPath;
    } else if (!portadaRetirada) {
        url = urlPortadaOriginal;
    }

    if (fotoPortadaFormulario.getAttribute('src') !== url) {
        fotoPortadaFormulario.hidden = true;
        iconoPortadaFormulario.hidden = false;
        textoPortadaFormulario.hidden = false;
        if (url) {
            fotoPortadaFormulario.src = url;
        } else {
            fotoPortadaFormulario.removeAttribute('src');
        }
    }

    if (tieneFoto) {
        textoFotografiarPortada.textContent = 'Cambiar foto';
    } else {
        textoFotografiarPortada.textContent = 'Fotografiar portada';
    }
    botonQuitarPortada.hidden = !tieneFoto;
}

// La imagen sustituye al indicador genérico cuando termina de cargarse.
fotoPortadaFormulario.addEventListener('load', function() {
    if (!pantallaFormulario.hidden && fotoPortadaFormulario.hasAttribute('src') &&
        fotoPortadaFormulario.complete && fotoPortadaFormulario.naturalWidth > 0) {
        fotoPortadaFormulario.hidden = false;
        iconoPortadaFormulario.hidden = true;
        textoPortadaFormulario.hidden = true;
    }
});

fotoPortadaFormulario.addEventListener('error', function() {
    if (!pantallaFormulario.hidden && fotoPortadaFormulario.hasAttribute('src') &&
        fotoPortadaFormulario.complete && fotoPortadaFormulario.naturalWidth === 0) {
        fotoPortadaFormulario.hidden = true;
        iconoPortadaFormulario.hidden = false;
        textoPortadaFormulario.hidden = false;
        console.error('No se ha podido visualizar la portada del formulario.');
    }
});

// Liberamos las direcciones temporales, sin borrar archivos almacenados.
function liberarPortadasFormulario() {
    solicitudPortadaFormulario++;
    if (fotoPortadaPendiente !== null) {
        liberarUrlPortada(fotoPortadaPendiente.webPath);
    }
    liberarUrlPortada(urlPortadaOriginal);
    fotoPortadaPendiente = null;
    urlPortadaOriginal = '';
}

function restablecerPortadaFormulario() {
    liberarPortadasFormulario();
    rutaPortadaOriginal = '';
    portadaRetirada = false;
    actualizarPortadaFormulario();
}

// Recuperamos la portada al editar sin convertir la carga en un cambio del libro.
async function cargarPortadaFormulario(libro) {
    if (!rutaPortadaOriginal) {
        return;
    }
    let solicitud = solicitudPortadaFormulario;
    try {
        let url = await recuperarPortada(rutaPortadaOriginal);
        // Una respuesta tardía no debe recuperar una portada ya retirada o sustituida.
        if (solicitud !== solicitudPortadaFormulario || pantallaFormulario.hidden ||
            libroEnEdicion !== libro || portadaRetirada || fotoPortadaPendiente !== null) {
            liberarUrlPortada(url);
            return;
        }
        urlPortadaOriginal = url;
        actualizarPortadaFormulario();
    } catch (error) {
        if (solicitud === solicitudPortadaFormulario) {
            console.error('No se ha podido recuperar la portada para su edición:', error);
        }
    }
}

// Evitamos iniciar otra captura, guardar o salir mientras se abre la cámara.
function cambiarEstadoCaptura(estado) {
    capturandoPortada = estado;
    botonFotografiarPortada.disabled = estado;
    botonQuitarPortada.disabled = estado;
    botonGuardarLibro.disabled = estado;
    botonCancelarFormulario.disabled = estado;
    botonVolverFormulario.disabled = estado;
}

async function fotografiarPortadaFormulario() {
    if (capturandoPortada || guardandoLibro || eliminandoLibro || pantallaFormulario.hidden) {
        return;
    }
    cambiarEstadoCaptura(true);
    try {
        let foto = await capturarPortada();
        // Si se cancela la captura, conservamos la fotografía anterior.
        if (foto !== null) {
            liberarPortadasFormulario();
            fotoPortadaPendiente = foto;
            portadaRetirada = false;
            actualizarPortadaFormulario();
        }
    } catch (error) {
        console.error('Error al capturar la portada:', error);
        mostrarNotificacion('No se ha podido obtener la fotografía.', 'error');
    } finally {
        cambiarEstadoCaptura(false);
    }
}

botonFotografiarPortada.addEventListener('click', fotografiarPortadaFormulario);
botonQuitarPortada.addEventListener('click', function() {
    if (!capturandoPortada && !guardandoLibro && !pantallaFormulario.hidden) {
        liberarPortadasFormulario();
        // La retirada es provisional hasta que se guardan los cambios.
        portadaRetirada = rutaPortadaOriginal !== '';
        actualizarPortadaFormulario();
    }
});

// Generamos las opciones de formato desde el modelo de datos.
function cargarFormatosFormulario() {
    campoFormato.textContent = '';
    let opcionInicial = document.createElement('option');
    opcionInicial.value = '';
    opcionInicial.textContent = 'Seleccionar formato';
    campoFormato.appendChild(opcionInicial);
    for (let i = 0; i < formatos.length; i++) {
        let opcion = document.createElement('option');
        opcion.value = formatos[i];
        opcion.textContent = formatos[i];
        campoFormato.appendChild(opcion);
    }
}
function cargarGenerosFormulario() {
    campoGenero.textContent = '';
    let opcionInicial = document.createElement('option');
    opcionInicial.value = '';
    opcionInicial.textContent = 'Seleccionar género';
    campoGenero.appendChild(opcionInicial);
    for (let i = 0; i < generos.length; i++) {
        let opcion = document.createElement('option');
        opcion.value = generos[i].nombre;
        opcion.textContent = generos[i].nombre;
        campoGenero.appendChild(opcion);
    }
}
function cargarGenerosAdicionales() {
    listaGenerosAdicionales.textContent = '';
    for (let i = 0; i < generos.length; i++) {
        let etiqueta = document.createElement('label');
        let casilla = document.createElement('input');
        casilla.type = 'checkbox';
        casilla.name = 'generosAdicionales';
        casilla.value = generos[i].nombre;
        casilla.id = 'genero-adicional-' + i;
        etiqueta.htmlFor = casilla.id;
        let nombre = document.createElement('span');
        nombre.textContent = generos[i].nombre;
        etiqueta.appendChild(casilla);
        etiqueta.appendChild(nombre);
        listaGenerosAdicionales.appendChild(etiqueta);
    }
}
// Impedimos seleccionar el género principal como adicional.
function actualizarGenerosAdicionales() {
    let casillas = listaGenerosAdicionales.querySelectorAll('input[type="checkbox"]');
    for (let i = 0; i < casillas.length; i++) {
        if (casillas[i].value === campoGenero.value) {
            casillas[i].checked = false;
            casillas[i].disabled = true;
        } else {
            casillas[i].disabled = false;
        }
    }
}
function obtenerGenerosAdicionales() {
    let generosSeleccionados = [];
    let casillas = listaGenerosAdicionales.querySelectorAll('input[type="checkbox"]:checked');
    for (let i = 0; i < casillas.length; i++) {
        let nombreGenero = casillas[i].value;
        if (!casillas[i].disabled && nombreGenero !== campoGenero.value &&
            buscarGenero(nombreGenero) !== null && !generosSeleccionados.includes(nombreGenero)) {
            generosSeleccionados.push(nombreGenero);
        }
    }
    return generosSeleccionados;
}
campoGenero.addEventListener('change', function() {
    actualizarGenerosAdicionales();
});
function establecerFavoritoFormulario(esFavorito) {
    let iconoFavorito = botonFavorito.querySelector('img');
    if (esFavorito) {
        botonFavorito.setAttribute('aria-pressed', 'true');
        iconoFavorito.src = corazonRelleno;
    } else {
        botonFavorito.setAttribute('aria-pressed', 'false');
        iconoFavorito.src = import.meta.env.BASE_URL + 'icons/heart.svg';
    }
}
botonFavorito.addEventListener('click', function() {
    let esFavorito = botonFavorito.getAttribute('aria-pressed') === 'true';
    establecerFavoritoFormulario(!esFavorito);
});
function limpiarErroresFormulario() {
    errorFormulario.textContent = '';
    errorFormulario.hidden = true;
    let camposInvalidos = formularioLibro.querySelectorAll('[aria-invalid="true"]');
    for (let i = 0; i < camposInvalidos.length; i++) {
        camposInvalidos[i].removeAttribute('aria-invalid');
        camposInvalidos[i].removeAttribute('aria-describedby');
    }
}
function mostrarErrorFormulario(mensaje, campo = null) {
    errorFormulario.textContent = mensaje;
    errorFormulario.hidden = false;
    if (campo !== null) {
        campo.setAttribute('aria-invalid', 'true');
        campo.setAttribute('aria-describedby', 'error-formulario');
        campo.focus();
    } else {
        errorFormulario.scrollIntoView({block: 'center'});
    }
}
// Comprobamos los datos antes de crear o guardar un libro.
function validarFormulario() {
    limpiarErroresFormulario();
    if (campoTitulo.value.trim() === '') {
        mostrarErrorFormulario('Introduce el título del libro.', campoTitulo);
        return false;
    }
    if (campoAutor.value.trim() === '') {
        mostrarErrorFormulario('Introduce el nombre del autor.', campoAutor);
        return false;
    }
    if (campoAnio.validity.badInput || (campoAnio.value !== '' &&
        (!Number.isInteger(Number(campoAnio.value)) || Number(campoAnio.value) <= 0))) {
        mostrarErrorFormulario('Introduce un año de publicación válido.', campoAnio);
        return false;
    }
    if (campoPaginas.validity.badInput || (campoPaginas.value !== '' &&
        (!Number.isInteger(Number(campoPaginas.value)) || Number(campoPaginas.value) <= 0))) {
        mostrarErrorFormulario('El número de páginas debe ser un entero mayor que cero.', campoPaginas);
        return false;
    }
    if (libroEnEdicion !== null && libroEnEdicion.paginas !== null &&
        libroEnEdicion.estado !== 'Terminado' && campoPaginas.value !== '' &&
        Number(campoPaginas.value) < libroEnEdicion.paginasLeidas) {
        mostrarErrorFormulario('El número total de páginas no puede ser inferior a las páginas ya leídas.', campoPaginas);
        return false;
    }
    if (campoFormato.value !== '' && !formatos.includes(campoFormato.value)) {
        mostrarErrorFormulario('Selecciona un formato de lectura válido.', campoFormato);
        return false;
    }
    if (campoGenero.value === '' || buscarGenero(campoGenero.value) === null) {
        mostrarErrorFormulario('Selecciona el género principal del libro.', campoGenero);
        return false;
    }
    return true;
}
function prepararFormulario() {
    formularioLibro.reset();
    restablecerPortadaFormulario();
    tituloFormulario.textContent = 'Añadir libro';
    textoGuardarLibro.textContent = 'Guardar libro';
    establecerFavoritoFormulario(false);
    selectorGenerosAdicionales.open = false;
    limpiarErroresFormulario();
    actualizarGenerosAdicionales();
}
function mostrarFormulario() {
    // Guardamos los valores una vez preparado el formulario completo.
    valoresInicialesFormulario = obtenerValoresFormulario();
    destinoPendiente = null;
    restablecerPortadaFicha();
    pantallaFicha.hidden = true;
    for (let i = 0; i < pantallas.length; i++) {
        let pantalla = document.getElementById(pantallas[i]);
        pantalla.hidden = true;
    }
    pantallaFormulario.hidden = false;
    window.scrollTo(0, 0);
    campoTitulo.focus({preventScroll: true});
}
function abrirFormulario() {
    libroSeleccionado = null;
    libroEnEdicion = null;
    prepararFormulario();
    mostrarFormulario();
}
function abrirFormularioEdicion(libro) {
    if (libro === null || guardandoLibro) {
        return;
    }
    prepararFormulario();
    libroEnEdicion = libro;
    tituloFormulario.textContent = 'Editar libro';
    textoGuardarLibro.textContent = 'Guardar cambios';
    campoTitulo.value = libro.titulo;
    campoAutor.value = libro.autor;
    campoEditorial.value = libro.editorial;
    if (libro.anioPublicacion !== null) {
        campoAnio.value = libro.anioPublicacion;
    }
    if (libro.paginas !== null) {
        campoPaginas.value = libro.paginas;
    }
    campoFormato.value = libro.formato;
    campoGenero.value = libro.generoPrincipal;
    campoSinopsis.value = libro.sinopsis;
    let casillas = listaGenerosAdicionales.querySelectorAll('input[type="checkbox"]');
    for (let i = 0; i < casillas.length; i++) {
        casillas[i].checked = libro.generosAdicionales.includes(casillas[i].value);
    }
    actualizarGenerosAdicionales();
    establecerFavoritoFormulario(libro.favorito);
    rutaPortadaOriginal = libro.portada || '';
    actualizarPortadaFormulario();
    mostrarFormulario();
    cargarPortadaFormulario(libro);
}
// Regresamos a la ficha si estábamos editando un libro.
function cerrarFormulario() {
    if (guardandoLibro || capturandoPortada) {
        return;
    }
    restablecerPortadaFormulario();
    if (libroEnEdicion !== null) {
        let libro = libroEnEdicion;
        libroEnEdicion = null;
        abrirFichaLibro(libro);
    } else {
        mostrarPantalla('biblioteca');
    }
}
botonAnadirLibro.addEventListener('click', function() {
    abrirFormulario();
});
botonPrimerLibro.addEventListener('click', function() {
    abrirFormulario();
});
botonEditarLibro.addEventListener('click', function() {
    abrirFormularioEdicion(libroSeleccionado);
});
botonVolverFormulario.addEventListener('click', function() {
    solicitarSalidaFormulario('volver');
});
botonCancelarFormulario.addEventListener('click', function() {
    solicitarSalidaFormulario('volver');
});

// CONFIRMACIÓN DE CAMBIOS SIN GUARDAR
let modalCambios = document.getElementById('modal-cambios-sin-guardar');
let botonCerrarCambios = document.getElementById('cerrar-cambios-icono');
let botonDescartarCambios = document.getElementById('descartar-cambios');
let botonSeguirEditando = document.getElementById('seguir-editando');

// Recogemos los valores tal como aparecen en el formulario, sin normalizarlos.
// Incluimos las entradas numéricas inválidas para detectar cambios aunque value esté vacío.
function obtenerValoresFormulario() {
    let valores = [
        campoTitulo.value,
        campoAutor.value,
        campoEditorial.value,
        campoAnio.value,
        campoAnio.validity.badInput,
        campoPaginas.value,
        campoPaginas.validity.badInput,
        campoFormato.value,
        campoGenero.value,
        campoSinopsis.value,
        botonFavorito.getAttribute('aria-pressed'),
        fotoPortadaPendiente,
        portadaRetirada
    ];
    let casillas = listaGenerosAdicionales.querySelectorAll('input[type="checkbox"]');
    for (let i = 0; i < casillas.length; i++) {
        valores.push(casillas[i].checked);
    }
    return valores;
}

// Comparamos los valores actuales con los que existían al abrir el formulario.
function hayCambiosSinGuardar() {
    let valoresActuales = obtenerValoresFormulario();
    if (valoresActuales.length !== valoresInicialesFormulario.length) {
        return true;
    }
    for (let i = 0; i < valoresActuales.length; i++) {
        if (valoresActuales[i] !== valoresInicialesFormulario[i]) {
            return true;
        }
    }
    return false;
}

// Ejecutamos la salida solicitada sin volver a abrir la confirmación.
function ejecutarSalidaFormulario(destino) {
    if (destino === 'volver') {
        cerrarFormulario();
    } else {
        mostrarPantalla(destino);
    }
}

// Solo pedimos confirmación cuando el formulario está visible y ha cambiado.
function solicitarSalidaFormulario(destino) {
    if (guardandoLibro || eliminandoLibro || capturandoPortada || modalCambios.open) {
        return;
    }
    if (!pantallaFormulario.hidden && hayCambiosSinGuardar()) {
        destinoPendiente = destino;
        modalCambios.showModal();
        return;
    }
    ejecutarSalidaFormulario(destino);
}

// Cancelamos la salida sin modificar los datos introducidos.
function continuarEdicion() {
    destinoPendiente = null;
    modalCambios.close();
}

function descartarCambiosFormulario() {
    if (!modalCambios.open || destinoPendiente === null) {
        return;
    }
    let destino = destinoPendiente;
    destinoPendiente = null;
    modalCambios.close();
    ejecutarSalidaFormulario(destino);
}

botonCerrarCambios.addEventListener('click', continuarEdicion);
botonSeguirEditando.addEventListener('click', continuarEdicion);
botonDescartarCambios.addEventListener('click', descartarCambiosFormulario);
modalCambios.addEventListener('cancel', function() {
    destinoPendiente = null;
});

// Recuperamos los datos introducidos en el formulario.
function obtenerDatosFormulario() {
    let datos = {
        titulo: campoTitulo.value.trim(),
        autor: campoAutor.value.trim(),
        editorial: campoEditorial.value.trim(),
        anioPublicacion: null,
        paginas: null,
        formato: campoFormato.value,
        generoPrincipal: campoGenero.value,
        generosAdicionales: obtenerGenerosAdicionales(),
        sinopsis: campoSinopsis.value.trim(),
        favorito: botonFavorito.getAttribute('aria-pressed') === 'true'
    };
    if (campoAnio.value !== '') {
        datos.anioPublicacion = Number(campoAnio.value);
    }
    if (campoPaginas.value !== '') {
        datos.paginas = Number(campoPaginas.value);
    }
    return datos;
}
function aplicarDatosFormulario(libro, datos) {
    libro.titulo = datos.titulo;
    libro.autor = datos.autor;
    libro.editorial = datos.editorial;
    libro.anioPublicacion = datos.anioPublicacion;
    libro.paginas = datos.paginas;
    libro.formato = datos.formato;
    libro.generoPrincipal = datos.generoPrincipal;
    libro.generosAdicionales = datos.generosAdicionales;
    libro.sinopsis = datos.sinopsis;
    libro.favorito = datos.favorito;
}
function cambiarEstadoGuardado(estado) {
    guardandoLibro = estado;
    botonGuardarLibro.disabled = estado;
    botonCancelarFormulario.disabled = estado;
    botonVolverFormulario.disabled = estado;
    botonFotografiarPortada.disabled = estado;
    botonQuitarPortada.disabled = estado;
    if (estado) {
        textoGuardarLibro.textContent = 'Guardando...';
    } else if (libroEnEdicion !== null) {
        textoGuardarLibro.textContent = 'Guardar cambios';
    } else {
        textoGuardarLibro.textContent = 'Guardar libro';
    }
}
async function guardarNuevoLibro() {
    let datos = obtenerDatosFormulario();
    let libro = crearLibro(datos.titulo, datos.autor, datos.generoPrincipal);
    if (libro === null) {
        mostrarErrorFormulario('No se ha podido crear el libro.');
        return;
    }
    aplicarDatosFormulario(libro, datos);
    cambiarEstadoGuardado(true);

    // Guardamos primero la fotografía y conservamos únicamente su ruta.
    if (fotoPortadaPendiente !== null) {
        try {
            libro.portada = await guardarPortada(fotoPortadaPendiente, libro.id);
        } catch (error) {
            console.error('Error al guardar la portada:', error);
            cambiarEstadoGuardado(false);
            mostrarErrorFormulario('No se ha podido guardar la portada. Inténtalo de nuevo.');
            return;
        }
    }

    libros.push(libro);
    let guardado = await guardarLibros();
    if (!guardado) {
        libros.pop();
        // Si falla Preferences, retiramos el archivo nuevo sin perder la foto pendiente.
        await eliminarPortadaSinReferencias(libro.portada);
        cambiarEstadoGuardado(false);
        mostrarErrorFormulario('No se ha podido guardar el libro. Inténtalo de nuevo.');
        return;
    }
    cambiarEstadoGuardado(false);
    cerrarFormulario();
    mostrarNotificacion('Libro añadido correctamente.');
}
// Obtenemos la fecha local sin convertirla a la zona horaria UTC.
function obtenerFechaLocal() {
    let fecha = new Date();
    let mes = fecha.getMonth() + 1;
    let dia = fecha.getDate();
    if (mes < 10) mes = '0' + mes;
    if (dia < 10) dia = '0' + dia;
    return fecha.getFullYear() + '-' + mes + '-' + dia;
}

// Comprobamos el estado con el avance real y registramos las fechas.
function actualizarEstadoLectura(libro, estadoAnterior) {
    if (libro.estado === 'Pendiente') {
        libro.paginasLeidas = 0;
        libro.porcentajeLeido = 0;
        libro.fechaInicio = '';
        libro.fechaFin = '';
        return;
    }
    let lecturaCompleta = libro.paginas !== null ?
        libro.paginasLeidas === libro.paginas : libro.porcentajeLeido === 100;
    if (lecturaCompleta) {
        libro.estado = 'Terminado';
    }
    if (libro.estado === 'Terminado') {
        libro.porcentajeLeido = 100;
        libro.paginasLeidas = libro.paginas === null ? 0 : libro.paginas;
        if (estadoAnterior !== 'Terminado') {
            libro.fechaFin = obtenerFechaLocal();
        }
    } else {
        if (libro.estado === 'Leyendo' && estadoAnterior === 'Pendiente') {
            libro.fechaInicio = obtenerFechaLocal();
        }
        libro.fechaFin = '';
    }
}

// Ajustamos el progreso si cambia el número total de páginas.
function actualizarProgresoEdicion(libro, paginasAnteriores) {
    if (libro.paginas === paginasAnteriores) {
        return;
    }
    let estadoAnterior = libro.estado;
    if (libro.estado === 'Terminado') {
        libro.porcentajeLeido = 100;
        libro.paginasLeidas = libro.paginas === null ? 0 : libro.paginas;
    } else if (libro.paginas === null) {
        libro.paginasLeidas = 0;
    } else {
        if (paginasAnteriores === null) {
            libro.paginasLeidas = Math.round(libro.paginas * libro.porcentajeLeido / 100);
            // El redondeo no debe completar una lectura todavía en curso.
            if (libro.porcentajeLeido < 100 && libro.paginasLeidas === libro.paginas) {
                libro.paginasLeidas = libro.paginas - 1;
            }
        }
        libro.porcentajeLeido = libro.paginasLeidas / libro.paginas * 100;
    }
    actualizarEstadoLectura(libro, estadoAnterior);
}
async function guardarLibroEditado() {
    if (libroEnEdicion === null) {
        return;
    }
    let libro = libroEnEdicion;
    let datos = obtenerDatosFormulario();
    // Conservamos los valores originales por si falla el almacenamiento.
    let datosAnteriores = {
        titulo: libro.titulo,
        autor: libro.autor,
        editorial: libro.editorial,
        anioPublicacion: libro.anioPublicacion,
        paginas: libro.paginas,
        formato: libro.formato,
        generoPrincipal: libro.generoPrincipal,
        generosAdicionales: libro.generosAdicionales,
        sinopsis: libro.sinopsis,
        favorito: libro.favorito
    };
    let paginasLeidasAnteriores = libro.paginasLeidas;
    let porcentajeAnterior = libro.porcentajeLeido;
    let estadoAnterior = libro.estado;
    let fechaInicioAnterior = libro.fechaInicio;
    let fechaFinAnterior = libro.fechaFin;
    let portadaAnterior = libro.portada;
    let teniaCampoPortada = 'portada' in libro;
    let portadaNueva = portadaAnterior;
    cambiarEstadoGuardado(true);

    // Si hay una foto nueva, guardamos su archivo antes de modificar el libro.
    if (fotoPortadaPendiente !== null) {
        try {
            portadaNueva = await guardarPortada(fotoPortadaPendiente, libro.id);
        } catch (error) {
            console.error('Error al guardar la portada:', error);
            cambiarEstadoGuardado(false);
            mostrarErrorFormulario('No se ha podido guardar la portada. Inténtalo de nuevo.');
            return;
        }
    } else if (portadaRetirada) {
        portadaNueva = '';
    }

    aplicarDatosFormulario(libro, datos);
    actualizarProgresoEdicion(libro, datosAnteriores.paginas);
    if (portadaNueva !== portadaAnterior) {
        libro.portada = portadaNueva;
    }
    let guardado = await guardarLibros();
    if (!guardado) {
        aplicarDatosFormulario(libro, datosAnteriores);
        libro.paginasLeidas = paginasLeidasAnteriores;
        libro.porcentajeLeido = porcentajeAnterior;
        libro.estado = estadoAnterior;
        libro.fechaInicio = fechaInicioAnterior;
        libro.fechaFin = fechaFinAnterior;
        if (teniaCampoPortada) {
            libro.portada = portadaAnterior;
        } else {
            delete libro.portada;
        }
        // Conservamos la portada original y la foto pendiente para otro intento.
        if (portadaNueva !== portadaAnterior) {
            await eliminarPortadaSinReferencias(portadaNueva);
        }
        cambiarEstadoGuardado(false);
        mostrarErrorFormulario('No se han podido guardar los cambios. Inténtalo de nuevo.');
        return;
    }

    // Solo retiramos la portada anterior una vez confirmados los cambios.
    if (portadaNueva !== portadaAnterior) {
        await eliminarPortadaSinReferencias(portadaAnterior);
    }
    cambiarEstadoGuardado(false);
    cerrarFormulario();
    mostrarNotificacion('Cambios guardados correctamente.');
}
async function guardarFormulario() {
    if (guardandoLibro || eliminandoLibro || capturandoPortada) {
        return;
    }
    if (!validarFormulario()) {
        return;
    }
    if (!almacenamientoDisponible) {
        mostrarErrorFormulario('El almacenamiento no está disponible. Reinicia la aplicación.');
        return;
    }
    if (libroEnEdicion === null) {
        await guardarNuevoLibro();
    } else {
        await guardarLibroEditado();
    }
}
formularioLibro.addEventListener('submit', function(evento) {
    evento.preventDefault();
    guardarFormulario();
});

// MIS LECTURAS
let origenFicha = 'biblioteca';
let categoriaLectura = 'Leyendo';
let categoriasLectura = document.getElementById('categorias-lectura');
let listaLecturas = document.getElementById('lista-lecturas');
let urlsLecturas = [];
let solicitudLecturas = 0;

function liberarPortadasLecturas() {
    solicitudLecturas++;
    for (let i = 0; i < urlsLecturas.length; i++) {
        liberarUrlPortada(urlsLecturas[i]);
    }
    urlsLecturas = [];
    listaLecturas.textContent = '';
}

function perteneceCategoria(libro, categoria) {
    if (categoria === 'Favoritos') {
        return libro.favorito;
    }
    return libro.estado === categoria;
}

// Calculamos todos los recuentos en un único recorrido de la biblioteca.
function contarLibrosPorEstado() {
    let recuento = {
        total: libros.length,
        Pendiente: 0,
        Leyendo: 0,
        Terminado: 0,
        Abandonado: 0,
        Favoritos: 0
    };

    for (let i = 0; i < libros.length; i++) {
        let libro = libros[i];

        if (libro.estado === 'Pendiente' || libro.estado === 'Leyendo' ||
            libro.estado === 'Terminado' || libro.estado === 'Abandonado') {
            recuento[libro.estado]++;
        }

        // Los favoritos pueden pertenecer a cualquiera de los estados.
        if (libro.favorito) {
            recuento.Favoritos++;
        }
    }

    return recuento;
}

// Las categorías se calculan a partir de la biblioteca, sin duplicar datos.
function actualizarLecturas() {
    liberarPortadasLecturas();
    categoriasLectura.textContent = '';
    let categorias = ['Leyendo', 'Pendiente', 'Terminado', 'Abandonado', 'Favoritos'];
    let nombres = ['Leyendo', 'Pendientes', 'Terminados', 'Abandonados', 'Favoritos'];
    let recuento = contarLibrosPorEstado();
    for (let i = 0; i < categorias.length; i++) {
        let categoria = categorias[i];
        let boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'categoria-lectura';
        boton.setAttribute('aria-pressed', String(categoria === categoriaLectura));
        let estado = buscarEstado(categoria);
        let icono = document.createElement('img');
        icono.src = import.meta.env.BASE_URL + 'icons/' + (estado ? estado.icono : 'heart.svg');
        icono.alt = '';
        let cifra = document.createElement('strong');
        cifra.textContent = recuento[categoria];
        let nombre = document.createElement('span');
        nombre.textContent = nombres[i];
        boton.appendChild(icono);
        boton.appendChild(cifra);
        boton.appendChild(nombre);
        boton.addEventListener('click', function() {
            categoriaLectura = categoria;
            actualizarLecturas();
            categoriasLectura.children[i].focus();
        });
        categoriasLectura.appendChild(boton);
    }
    document.getElementById('titulo-lista-lecturas').textContent = categoriaLectura === 'Leyendo' ?
        'Lecturas en curso' : nombres[categorias.indexOf(categoriaLectura)];
    for (let i = 0; i < libros.length; i++) {
        if (perteneceCategoria(libros[i], categoriaLectura)) {
            crearTarjetaLectura(libros[i]);
        }
    }
    document.getElementById('lecturas-vacias').hidden = listaLecturas.children.length > 0;
}

async function cargarFotoLectura(libro, portada, solicitud) {
    try {
        let url = await recuperarPortada(libro.portada);
        if (solicitud !== solicitudLecturas) {
            liberarUrlPortada(url);
            return;
        }
        urlsLecturas.push(url);
        let foto = document.createElement('img');
        foto.className = 'foto-lectura';
        foto.alt = 'Portada de ' + libro.titulo;
        foto.hidden = true;
        foto.addEventListener('load', function() { foto.hidden = false; });
        foto.src = url;
        portada.appendChild(foto);
    } catch (error) {
        console.error('No se ha podido recuperar la portada:', error);
    }
}

function crearTarjetaLectura(libro) {
    let tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta-lectura';
    let portada = document.createElement('div');
    portada.className = 'portada-lectura';
    let genero = buscarGenero(libro.generoPrincipal) || buscarGenero('Otros');
    portada.style.backgroundColor = genero.color;
    portada.style.color = obtenerColorTexto(genero.color);
    portada.textContent = libro.titulo;
    let datos = document.createElement('div');
    datos.className = 'datos-lectura';
    let titulo = document.createElement('h3');
    titulo.textContent = libro.titulo;
    let autor = document.createElement('p');
    autor.textContent = libro.autor;
    let porcentaje = Math.max(0, Math.min(100, Number(libro.porcentajeLeido) || 0));
    let avance = document.createElement('p');
    avance.textContent = (libro.paginas > 0 ? libro.paginasLeidas + ' de ' + libro.paginas + ' páginas · ' : '') + porcentajeVisible(porcentaje) + ' %';
    let progreso = document.createElement('progress');
    progreso.max = 100;
    progreso.value = porcentaje;
    progreso.setAttribute('aria-label', 'Progreso de ' + libro.titulo);
    let boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = 'Ver libro';
    boton.addEventListener('click', function() { abrirFichaLibro(libro); });
    datos.appendChild(titulo);
    datos.appendChild(autor);
    datos.appendChild(avance);
    datos.appendChild(progreso);
    datos.appendChild(boton);
    tarjeta.appendChild(portada);
    tarjeta.appendChild(datos);
    listaLecturas.appendChild(tarjeta);
    if (libro.portada) {
        cargarFotoLectura(libro, portada, solicitudLecturas);
    }
}

// Seguimiento sencillo desde la ficha individual.
let modalSeguimiento = document.getElementById('modal-seguimiento');
let estadoSeguimiento = document.getElementById('estado-seguimiento');
let avanceSeguimiento = document.getElementById('avance-seguimiento');
let errorSeguimiento = document.getElementById('error-seguimiento');
let guardarSeguimiento = document.getElementById('guardar-seguimiento');
let cancelarSeguimiento = document.getElementById('cancelar-seguimiento');

function ajustarAvanceSeguimiento() {
    let terminado = estadoSeguimiento.value === 'Terminado';
    let pendiente = estadoSeguimiento.value === 'Pendiente';
    avanceSeguimiento.disabled = terminado || pendiente;
    if (terminado) avanceSeguimiento.value = avanceSeguimiento.max;
    if (pendiente) avanceSeguimiento.value = 0;
}

document.getElementById('seguimiento-libro').addEventListener('click', function() {
    if (!libroSeleccionado || guardandoLibro) return;
    estadoSeguimiento.textContent = '';
    for (let i = 0; i < estadosLectura.length; i++) {
        let opcion = document.createElement('option');
        opcion.value = estadosLectura[i].nombre;
        opcion.textContent = opcion.value;
        estadoSeguimiento.appendChild(opcion);
    }
    estadoSeguimiento.value = libroSeleccionado.estado;
    let tienePaginas = libroSeleccionado.paginas > 0;
    document.getElementById('etiqueta-avance').textContent = tienePaginas ? 'Páginas leídas' : 'Porcentaje leído (%)';
    avanceSeguimiento.max = tienePaginas ? libroSeleccionado.paginas : 100;
    avanceSeguimiento.value = tienePaginas ? libroSeleccionado.paginasLeidas : porcentajeVisible(libroSeleccionado.porcentajeLeido);
    errorSeguimiento.hidden = true;
    ajustarAvanceSeguimiento();
    modalSeguimiento.showModal();
});
estadoSeguimiento.addEventListener('change', ajustarAvanceSeguimiento);
cancelarSeguimiento.addEventListener('click', function() { if (!guardandoLibro) modalSeguimiento.close(); });
modalSeguimiento.addEventListener('cancel', function(evento) { if (guardandoLibro) evento.preventDefault(); });

document.getElementById('formulario-seguimiento').addEventListener('submit', async function(evento) {
    evento.preventDefault();
    if (guardandoLibro || !libroSeleccionado) return;
    let libro = libroSeleccionado;
    let avance = Number(avanceSeguimiento.value);
    let estado = estadoSeguimiento.value;
    errorSeguimiento.hidden = true;
    if (!almacenamientoDisponible || avanceSeguimiento.value === '' || !Number.isInteger(avance) || avance < 0 || avance > Number(avanceSeguimiento.max) || !buscarEstado(estado)) {
        errorSeguimiento.textContent = 'Comprueba el avance indicado y la disponibilidad del almacenamiento.';
        errorSeguimiento.hidden = false;
        return;
    }
    // Conservamos los datos originales para restaurarlos si falla el guardado.
    let anterior = {estado: libro.estado, paginasLeidas: libro.paginasLeidas, porcentajeLeido: libro.porcentajeLeido, fechaInicio: libro.fechaInicio, fechaFin: libro.fechaFin};
    libro.estado = estado;
    if (libro.paginas > 0) {
        libro.paginasLeidas = avance;
        libro.porcentajeLeido = avance / libro.paginas * 100;
    } else {
        libro.porcentajeLeido = avance;
        libro.paginasLeidas = 0;
    }
    actualizarEstadoLectura(libro, anterior.estado);
    guardandoLibro = true;
    guardarSeguimiento.disabled = true;
    cancelarSeguimiento.disabled = true;
    estadoSeguimiento.disabled = true;
    avanceSeguimiento.disabled = true;
    let guardado = await guardarLibros();
    guardandoLibro = false;
    guardarSeguimiento.disabled = false;
    cancelarSeguimiento.disabled = false;
    estadoSeguimiento.disabled = false;
    ajustarAvanceSeguimiento();
    if (!guardado) {
        libro.estado = anterior.estado;
        libro.paginasLeidas = anterior.paginasLeidas;
        libro.porcentajeLeido = anterior.porcentajeLeido;
        libro.fechaInicio = anterior.fechaInicio;
        libro.fechaFin = anterior.fechaFin;
        errorSeguimiento.textContent = 'No se han podido guardar los cambios. Inténtalo de nuevo.';
        errorSeguimiento.hidden = false;
        return;
    }
    modalSeguimiento.close();
    mostrarEstadoFicha(libro);
    mostrarProgresoFicha(libro);
    mostrarNotificacion('Seguimiento actualizado correctamente.');
});

// ESTADÍSTICAS BÁSICAS
function actualizarEstadisticas() {
    // Reutilizamos los recuentos de la biblioteca completa.
    let recuento = contarLibrosPorEstado();

    document.getElementById('estadistica-total').textContent = recuento.total;
    document.getElementById('estadistica-pendientes').textContent = recuento.Pendiente;
    document.getElementById('estadistica-leyendo').textContent = recuento.Leyendo;
    document.getElementById('estadistica-terminados').textContent = recuento.Terminado;
    document.getElementById('estadistica-abandonados').textContent = recuento.Abandonado;
    document.getElementById('estadistica-favoritos').textContent = recuento.Favoritos;
}


// INICIALIZACIÓN DE LA APLICACIÓN
async function iniciarAplicacion() {
    let almacenamientoCargado = await cargarAlmacenamiento();
    if (!almacenamientoCargado) {
        console.error('No se han podido recuperar todos los datos.');
        mostrarNotificacion('No se han podido recuperar todos los datos.', 'error');
    } else {
        let bibliotecaInicializada = await inicializarBiblioteca();
        almacenamientoDisponible = bibliotecaInicializada;
        if (!bibliotecaInicializada) {
            console.error('No se ha podido inicializar la biblioteca.');
            mostrarNotificacion('No se ha podido inicializar la biblioteca.', 'error');
        }
    }
    generarLeyenda(leyendaEstados, estadosLectura);
    generarLeyenda(listaGeneros, generos);
    cargarFormatosFormulario();
    cargarGenerosFormulario();
    cargarGenerosAdicionales();
    mostrarPantalla('biblioteca');
    cambiarTema(preferencias.tema);
    botonClaro.addEventListener('click', function() {
        seleccionarTema('claro');
    });
    botonOscuro.addEventListener('click', function() {
        seleccionarTema('oscuro');
    });
}
iniciarAplicacion();
