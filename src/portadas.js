import { Camera, EncodingType, CameraErrorCode } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';

// Capturamos la portada sin guardarla en la galería pública.
export async function capturarPortada() {
    try {
        let foto = await Camera.takePhoto({
            quality: 80,
            targetWidth: 600,
            targetHeight: 900,
            correctOrientation: true,
            encodingType: EncodingType.JPEG,
            saveToGallery: false,
            editable: 'no',
            webUseInput: true,
            includeMetadata: false
        });

        // Conservamos el resultado completo para su posterior almacenamiento.
        if (!foto.webPath) {
            throw new Error('No se ha obtenido una ruta de previsualización.');
        }
        return foto;
    } catch (error) {
        // Camera identifica la cancelación de forma distinta en Android y en la web.
        if (error.code === CameraErrorCode.TakePhotoCancelled ||
            (Capacitor.getPlatform() === 'web' && error.message === 'User cancelled photos app')) {
            return null;
        }
        // Los demás errores se gestionarán desde la interfaz.
        throw error;
    }
}

// Conservamos la extensión del formato real de las imágenes seleccionadas en la web.
function obtenerExtensionPortada(tipo) {
    if (tipo === 'image/jpeg') {
        return 'jpg';
    }
    if (tipo === 'image/svg+xml') {
        return 'svg';
    }
    if (tipo === 'image/x-icon' || tipo === 'image/vnd.microsoft.icon') {
        return 'ico';
    }
    if (!/^image\/[a-z0-9]+$/.test(tipo)) {
        throw new Error('Formato de imagen no reconocido.');
    }
    return tipo.split('/')[1];
}

// Guardamos la fotografía sin modificar los datos bibliográficos del libro.
export async function guardarPortada(foto, idLibro) {
    let datos;
    let extension = 'jpg';

    if (Capacitor.getPlatform() === 'web') {
        let respuesta = await fetch(foto.webPath);
        if (!respuesta.ok) {
            throw new Error('No se ha podido recuperar la fotografía seleccionada.');
        }
        datos = await respuesta.blob();
        extension = obtenerExtensionPortada(datos.type);
    } else {
        // Leemos el archivo original, no la miniatura devuelta por Camera.
        if (!foto.uri) {
            throw new Error('No se ha obtenido la URI de la fotografía.');
        }
        let archivo = await Filesystem.readFile({path: foto.uri});
        datos = archivo.data;
    }

    // Cada sustitución utiliza un archivo diferente para conservar la portada anterior.
    let ruta = 'portadas/' + idLibro + '_' + Date.now() + '.' + extension;
    await Filesystem.writeFile({
        path: ruta,
        data: datos,
        directory: Directory.Data,
        recursive: true
    });
    return ruta;
}

// Recuperamos una dirección de previsualización según el entorno de ejecución.
export async function recuperarPortada(ruta) {
    if (!ruta) {
        return '';
    }
    if (Capacitor.getPlatform() === 'web') {
        let archivo = await Filesystem.readFile({
            path: ruta,
            directory: Directory.Data
        });
        if (!(archivo.data instanceof Blob)) {
            throw new Error('El archivo de portada no contiene una imagen válida.');
        }
        return URL.createObjectURL(archivo.data);
    }
    let archivo = await Filesystem.getUri({
        path: ruta,
        directory: Directory.Data
    });
    return Capacitor.convertFileSrc(archivo.uri);
}

// Eliminamos únicamente el archivo indicado cuando el CRUD confirma la operación.
export async function eliminarPortada(ruta) {
    if (!ruta) {
        return;
    }
    await Filesystem.deleteFile({
        path: ruta,
        directory: Directory.Data
    });
}

// Liberamos las URL temporales de las imágenes cuando dejan de utilizarse en el navegador.
export function liberarUrlPortada(url) {
    if (Capacitor.getPlatform() === 'web' && url && url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
    }
}
