// Colección de libros de la biblioteca.
export const libros = [];


// Géneros literarios y colores del libro de estilo.
export const generos = [
    { nombre: 'Fantasía', color: '#8954B3', personalizado: false },
    { nombre: 'Ciencia ficción', color: '#3678C8', personalizado: false },
    { nombre: 'Terror', color: '#781F35', personalizado: false },
    { nombre: 'Misterio y suspense', color: '#596D80', personalizado: false },
    { nombre: 'Novela negra', color: '#303038', personalizado: false },
    { nombre: 'Novela histórica', color: '#98734F', personalizado: false },
    { nombre: 'Romántica', color: '#D77E9F', personalizado: false },
    { nombre: 'Aventuras', color: '#26936C', personalizado: false },
    { nombre: 'Narrativa contemporánea', color: '#DF7766', personalizado: false },
    { nombre: 'Clásicos', color: '#D1B994', personalizado: false },
    { nombre: 'Distopía', color: '#858991', personalizado: false },
    { nombre: 'Humor y sátira', color: '#E8C344', personalizado: false },
    { nombre: 'Poesía', color: '#B5A0DA', personalizado: false },
    { nombre: 'Teatro', color: '#C33E4D', personalizado: false },
    { nombre: 'Ensayo', color: '#245C69', personalizado: false },
    { nombre: 'Filosofía', color: '#454278', personalizado: false },
    { nombre: 'Biografía y autobiografía', color: '#79513D', personalizado: false },
    { nombre: 'Divulgación científica', color: '#36B8B8', personalizado: false },
    { nombre: 'Historia', color: '#BF913D', personalizado: false },
    { nombre: 'Desarrollo personal', color: '#9EB68D', personalizado: false },
    { nombre: 'Literatura infantil', color: '#F3A04E', personalizado: false },
    { nombre: 'Literatura juvenil', color: '#CB4A91', personalizado: false },
    { nombre: 'Cómic y novela gráfica', color: '#B5CF53', personalizado: false },
    { nombre: 'Otros', color: '#C8C8CC', personalizado: false }
];


// Calculamos la luminosidad de cada componente del color.
function luminosidadColor(componente) {
    componente = componente / 255;
    if (componente <= 0.04045) {
        return componente / 12.92;
    }
    return Math.pow((componente + 0.055) / 1.055, 2.4);
}

// Elegimos texto blanco o negro para los lomos y las portadas.
export function obtenerColorTexto(colorFondo) {
    let rojo = parseInt(colorFondo.slice(1, 3), 16);
    let verde = parseInt(colorFondo.slice(3, 5), 16);
    let azul = parseInt(colorFondo.slice(5, 7), 16);
    let luminosidad = 0.2126 * luminosidadColor(rojo) +
        0.7152 * luminosidadColor(verde) + 0.0722 * luminosidadColor(azul);
    if (luminosidad > 0.179) {
        return '#000000';
    }
    return '#FFFFFF';
}


// Estados de lectura y su representación cromática.
export const estadosLectura = [
    {
        nombre: 'Pendiente',
        color: '#64748B',
        fondo: '#E5EAF0',
        icono: 'bookmark.svg'
    },
    {
        nombre: 'Leyendo',
        color: '#946B20',
        fondo: '#F5EBD4',
        icono: 'book-open.svg'
    },
    {
        nombre: 'Terminado',
        color: '#387354',
        fondo: '#E0EFE5',
        icono: 'circle-check.svg'
    },
    {
        nombre: 'Abandonado',
        color: '#A34B50',
        fondo: '#F5E2E4',
        icono: 'circle-x.svg'
    }
];


// Formatos de los libros.
export const formatos = [
    'Libro físico',
    'Libro digital',
    'Audiolibro'
];


// Preferencias iniciales del usuario.
export const preferencias = {
    tema: 'claro',
    ordenacion: 'titulo',
    sentidoOrden: 'ascendente'
};


// Identificador de los libros.
let ultimoIdLibro = 0;


// Generamos un identificador que no coincida con los libros existentes.
function generarIdLibro() {

    for (let i = 0; i < libros.length; i++) {

        if (libros[i].id > ultimoIdLibro) {
            ultimoIdLibro = libros[i].id;
        }

    }

    ultimoIdLibro++;

    return ultimoIdLibro;

}


// Buscamos un género literario por su nombre.
export function buscarGenero(nombreGenero) {

    for (let i = 0; i < generos.length; i++) {

        if (generos[i].nombre === nombreGenero) {
            return generos[i];
        }

    }

    return null;

}


// Obtenemos la información de un estado de lectura.
export function buscarEstado(nombreEstado) {

    for (let i = 0; i < estadosLectura.length; i++) {

        if (estadosLectura[i].nombre === nombreEstado) {
            return estadosLectura[i];
        }

    }

    return null;

}


// Asignamos una altura al lomo entre 110 y 150 píxeles.
function generarAlturaLomo() {

    return Math.floor(Math.random() * 41) + 110;

}


// Creación de un libro con sus propiedades iniciales.
export function crearLibro(titulo, autor, generoPrincipal) {

    titulo = titulo.trim();
    autor = autor.trim();

    // Comprobación de los campos obligatorios.
    if (titulo === '' || autor === '' || buscarGenero(generoPrincipal) === null) {
        return null;
    }

    let libro = {

        // Información bibliográfica.
        id: generarIdLibro(),
        titulo: titulo,
        autor: autor,
        editorial: '',
        anioPublicacion: null,
        paginas: null,
        formato: '',
        sinopsis: '',
        portada: '',

        // Clasificación.
        generoPrincipal: generoPrincipal,
        generosAdicionales: [],
        favorito: false,

        // Seguimiento de lectura.
        estado: 'Pendiente',
        paginasLeidas: 0,
        porcentajeLeido: 0,
        fechaInicio: '',
        fechaFin: '',
        valoracion: 0,
        notas: [],
        resena: '',

        // Representación en la estantería.
        alturaLomo: generarAlturaLomo()

    };

    return libro;

}


// Creación de una nota asociada a un libro.
export function crearNota(libro, texto, pagina = null) {

    texto = texto.trim();

    if (texto === '') {
        return null;
    }

    if (pagina !== null) {

        if (!Number.isInteger(pagina) || pagina < 1) {
            return null;
        }

        if (libro.paginas !== null && pagina > libro.paginas) {
            return null;
        }

    }

    let idNota = 0;

    for (let i = 0; i < libro.notas.length; i++) {

        if (libro.notas[i].id > idNota) {
            idNota = libro.notas[i].id;
        }

    }

    let nota = {
        id: idNota + 1,
        fecha: new Date().toISOString(),
        pagina: pagina,
        texto: texto
    };

    return nota;

}