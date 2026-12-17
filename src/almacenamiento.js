import { Preferences } from '@capacitor/preferences';

import {
    libros,
    generos,
    preferencias,
    buscarEstado,
    formatos
} from './biblioteca.js';

import { cargarCatalogoInicial } from './catalogoInicial.js';


// Guardamos los datos convirtiéndolos a formato JSON.
async function guardarDatos(clave, datos) {

    try {

        await Preferences.set({
            key: clave,
            value: JSON.stringify(datos)
        });

        return true;

    } catch (error) {

        console.error('Error al guardar ' + clave + ':', error);

        return false;

    }

}


// Recuperamos los datos almacenados y los convertimos
// nuevamente en objetos o arrays de JavaScript.
async function cargarDatos(clave) {

    let resultado = await Preferences.get({
        key: clave
    });

    if (resultado.value === null) {
        return null;
    }

    let datos = JSON.parse(resultado.value);
    if (datos === null) {
        throw new Error('Datos almacenados no válidos: ' + clave);
    }
    return datos;

}


// Funciones de guardado de la biblioteca.
export async function guardarLibros() {

    return await guardarDatos('libros', libros);

}


export async function guardarPreferencias() {

    return await guardarDatos('preferencias', preferencias);

}


// Comprobamos si existe una biblioteca almacenada.
// El catálogo inicial solo se incorpora cuando todavía
// no existe la clave correspondiente a los libros.
export async function inicializarBiblioteca() {

    try {

        let resultado = await Preferences.get({
            key: 'libros'
        });

        if (resultado.value === null) {

            let catalogoCargado = cargarCatalogoInicial();

            if (!catalogoCargado) {
                return false;
            }

            return await guardarLibros();

        }

        return true;

    } catch (error) {

        console.error('Error al inicializar la biblioteca:', error);

        return false;

    }

}


// Validamos los tipos y los límites básicos antes de cargar los datos.
function enteroPositivo(valor) {
    return Number.isInteger(valor) && valor > 0;
}

function libroValido(libro) {
    if (libro === null || typeof libro !== 'object' || Array.isArray(libro)) return false;
    if (!enteroPositivo(libro.id) ||
        typeof libro.titulo !== 'string' || libro.titulo.trim() === '' ||
        typeof libro.autor !== 'string' || libro.autor.trim() === '' ||
        typeof libro.editorial !== 'string' || typeof libro.sinopsis !== 'string' ||
        (libro.portada !== undefined && typeof libro.portada !== 'string') ||
        typeof libro.resena !== 'string' || typeof libro.favorito !== 'boolean' ||
        (libro.anioPublicacion !== null && !enteroPositivo(libro.anioPublicacion)) ||
        (libro.paginas !== null && !enteroPositivo(libro.paginas)) ||
        (libro.formato !== '' && !formatos.includes(libro.formato)) ||
        typeof libro.generoPrincipal !== 'string' || libro.generoPrincipal.trim() === '' ||
        !Array.isArray(libro.generosAdicionales) || !Array.isArray(libro.notas) ||
        buscarEstado(libro.estado) === null ||
        !Number.isInteger(libro.paginasLeidas) || libro.paginasLeidas < 0 ||
        (libro.paginas !== null && libro.paginasLeidas > libro.paginas) ||
        !Number.isFinite(libro.porcentajeLeido) || libro.porcentajeLeido < 0 || libro.porcentajeLeido > 100 ||
        typeof libro.fechaInicio !== 'string' || typeof libro.fechaFin !== 'string' ||
        !Number.isInteger(libro.valoracion) || libro.valoracion < 0 || libro.valoracion > 5 ||
        !enteroPositivo(libro.alturaLomo)) return false;

    for (let i = 0; i < libro.generosAdicionales.length; i++) {
        if (typeof libro.generosAdicionales[i] !== 'string' || libro.generosAdicionales[i].trim() === '') return false;
    }
    for (let i = 0; i < libro.notas.length; i++) {
        let nota = libro.notas[i];
        if (nota === null || typeof nota !== 'object' || Array.isArray(nota) ||
            !enteroPositivo(nota.id) || typeof nota.fecha !== 'string' ||
            typeof nota.texto !== 'string' ||
            (nota.pagina !== null && !enteroPositivo(nota.pagina))) return false;
    }
    return true;
}

function generoValido(genero) {
    return genero !== null && typeof genero === 'object' && !Array.isArray(genero) &&
        typeof genero.nombre === 'string' && genero.nombre.trim() !== '' &&
        typeof genero.color === 'string' && genero.color.length === 7 && genero.color[0] === '#' &&
        typeof genero.personalizado === 'boolean';
}


// Recuperamos los libros sin sustituir el array original.
export async function cargarLibros() {

    try {

        let datos = await cargarDatos('libros');

        if (datos !== null) {

            if (!Array.isArray(datos)) {

                console.error('Los datos de los libros no son válidos.');

                return false;

            }

            // Comprobamos toda la colección antes de vaciar el array original.
            for (let i = 0; i < datos.length; i++) {
                if (!libroValido(datos[i])) {
                    console.error('Registro no válido en libros:', i);
                    return false;
                }
                for (let j = 0; j < i; j++) {
                    if (datos[i].id === datos[j].id) {
                        console.error('Registro duplicado en libros:', i);
                        return false;
                    }
                }
            }

            libros.length = 0;

            for (let i = 0; i < datos.length; i++) {

                libros.push(datos[i]);

            }

        }

        return true;

    } catch (error) {

        console.error('Error al recuperar los libros:', error);

        return false;

    }

}


// Recuperación de los géneros literarios.
export async function cargarGeneros() {

    try {

        let datos = await cargarDatos('generos');

        if (datos !== null) {

            if (!Array.isArray(datos)) {

                console.error('Los datos de los géneros no son válidos.');

                return false;

            }

            // Comprobamos toda la colección antes de vaciar el array original.
            for (let i = 0; i < datos.length; i++) {
                if (!generoValido(datos[i])) {
                    console.error('Registro no válido en generos:', i);
                    return false;
                }
                for (let j = 0; j < i; j++) {
                    if (datos[i].nombre === datos[j].nombre) {
                        console.error('Registro duplicado en generos:', i);
                        return false;
                    }
                }
            }

            generos.length = 0;

            for (let i = 0; i < datos.length; i++) {

                generos.push(datos[i]);

            }

        }

        return true;

    } catch (error) {

        console.error('Error al recuperar los géneros:', error);

        return false;

    }

}


// Recuperamos las preferencias del usuario.
// Si algún valor no es válido, conservamos el valor
// definido inicialmente en el modelo de datos.
export async function cargarPreferencias() {

    try {

        let datos = await cargarDatos('preferencias');

        if (datos !== null) {

            if (typeof datos !== 'object' || Array.isArray(datos)) {

                console.error('Las preferencias no son válidas.');

                return false;

            }

            if (datos.tema === 'claro' || datos.tema === 'oscuro') {

                preferencias.tema = datos.tema;

            }

            if (
                datos.ordenacion === 'titulo' ||
                datos.ordenacion === 'autor' ||
                datos.ordenacion === 'genero' ||
                datos.ordenacion === 'anio' ||
                datos.ordenacion === 'incorporacion' ||
                datos.ordenacion === 'paginas' ||
                datos.ordenacion === 'valoracion'
            ) {

                preferencias.ordenacion = datos.ordenacion;

            }

            if (
                datos.sentidoOrden === 'ascendente' ||
                datos.sentidoOrden === 'descendente'
            ) {

                preferencias.sentidoOrden = datos.sentidoOrden;

            }

        }

        return true;

    } catch (error) {

        console.error('Error al recuperar las preferencias:', error);

        return false;

    }

}


// Recuperamos los datos almacenados antes de mostrar la aplicación.
export async function cargarAlmacenamiento() {

    let generosCargados = await cargarGeneros();
    let librosCargados = await cargarLibros();
    let preferenciasCargadas = await cargarPreferencias();

    return generosCargados && librosCargados && preferenciasCargadas;

}