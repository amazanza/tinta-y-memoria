# Tinta y memoria

**Asignatura:** Desarrollo de aplicaciones interactivas — Grado en Multimedia, Universitat Oberta de Catalunya (UOC).

## 1. Descripción de la aplicación

Tinta y memoria es una aplicación de gestión de bibliotecas personales y seguimiento de lectura. La colección se representa mediante una estantería generativa desarrollada con p5.js cuyo aspecto cambia en función de los libros registrados. La aplicación permite gestionar ejemplares, buscar, filtrar y ordenar la colección, registrar el progreso de lectura, personalizar las portadas y consultar estadísticas básicas. Los datos se conservan localmente.

La aplicación ha sido desarrollada con HTML, CSS, JavaScript, p5.js, Vite y Capacitor.

## 2. Requisitos de instalación

Para instalar y ejecutar el proyecto se necesita:

- Node.js y npm. Durante el desarrollo se utilizaron Node.js 26.14.0 y npm 11.21.3.
- Android Studio con el SDK de Android correspondiente a la API 37 y un dispositivo virtual o físico disponible.
- JDK 25 para ejecutar Gradle, de acuerdo con la configuración del proyecto, y JDK 21 para la compilación del complemento Capacitor Camera. Ambas versiones pueden coexistir.
- Conexión a Internet para descargar las dependencias de npm y Gradle durante la instalación inicial.

No es necesario instalar Capacitor, Vite ni p5.js globalmente. Las versiones de las dependencias del proyecto están recogidas en `package.json` y fijadas en `package-lock.json`. El proyecto incluye p5.js 2.4.0, Vite 8.4.3 y Capacitor 9.2.0 (Core, CLI y Android).

## 3. Instalación del proyecto

1. Descomprimir el archivo ZIP en una carpeta local. Se recomienda utilizar una ruta sin caracteres acentuados para evitar el problema detectado durante la configuración de Gradle.
2. Abrir la carpeta raíz `tinta-y-memoria` en Visual Studio Code o en una terminal. Es la carpeta en la que se encuentran `package.json` e `index.html`.
3. Instalar las dependencias a partir del archivo de bloqueo:

```bash
npm ci
```

La instalación generará la carpeta `node_modules`, que no se incluye en el ZIP de entrega.

## 4. Ejecución en el navegador (opcional)

Desde la carpeta raíz del proyecto, ejecutar:

```bash
npm run dev
```

Abrir en el navegador la dirección que aparece en la terminal, normalmente `http://localhost:5173/`. Mantener la terminal abierta mientras se utiliza el servidor local.

Esta ejecución permite comprobar la interfaz y las funcionalidades web. El comportamiento de la cámara y el almacenamiento nativo debe comprobarse en Android.

## 5. Compilación y ejecución en Android

Ejecutar los siguientes comandos desde la carpeta raíz del proyecto, en este orden:

```bash
npm run build
npx cap sync android
npx cap open android
```

El primer comando genera los archivos de distribución en `dist`. El segundo sincroniza esos archivos y los complementos de Capacitor con el proyecto Android. El tercero abre el proyecto en Android Studio.

En Android Studio:

1. Esperar a que termine la sincronización de Gradle. Si fuera necesario, instalar los componentes del SDK que solicite el entorno.
2. Seleccionar un dispositivo virtual en Device Manager o conectar un dispositivo Android compatible.
3. Seleccionar la configuración `app` y pulsar Run (▶) para compilar, instalar y ejecutar la aplicación.

Si Gradle no encuentra Java 21, comprobar que el JDK 21 está instalado y que Gradle puede localizarlo. En Windows, se puede indicar su ruta en el archivo de preferencias de Gradle del usuario (`%USERPROFILE%\.gradle\gradle.properties`) mediante la propiedad `org.gradle.java.installations.paths`. Debe utilizarse la ruta real de la instalación, con barras `/`, sin las comillas y sin sustituir el JDK 25 requerido por el daemon de Gradle.

Ejemplo orientativo (adaptar a la carpeta instalada en cada equipo):

```properties
org.gradle.java.installations.paths=C:/Program Files/Microsoft/jdk-21.0.13.103-hotspot
```

Después de realizar modificaciones en los archivos web, repetir `npm run build` y `npx cap sync android` antes de volver a ejecutar la aplicación en Android Studio.

## 6. Identificación del dispositivo utilizado en las pruebas

- **Entorno:** emulador de Android Studio.
- **Modelo de dispositivo virtual:** Medium Phone.
- **Sistema operativo:** Android 17.
- **Nivel de API:** 37.
- **Tipo de terminal:** dispositivo móvil virtual.

## 7. Instrucciones de uso

Al iniciar la aplicación por primera vez, se carga un catálogo inicial de 22 libros de ejemplo. La navegación se realiza mediante las cuatro secciones principales:

- **Mi biblioteca:** permite consultar la estantería, añadir libros y acceder a su ficha individual pulsando sobre el lomo. Desde la ficha se pueden editar o eliminar los ejemplares. La colección puede consultarse mediante el buscador por título, autor y editorial, los filtros por género, estado de lectura y favoritos, y los criterios de ordenación.
- **Mis lecturas:** agrupa los libros según su estado de lectura y permite consultar los favoritos. Desde la ficha del libro se accede al seguimiento de lectura para registrar su estado, las páginas leídas o el porcentaje completado.
- **Estadísticas:** muestra el número total de libros, su distribución por estados de lectura y la cantidad de favoritos.
- **Configuración:** permite escoger entre el modo claro y el modo oscuro.

Para personalizar la portada de un libro, utilizar el botón de captura de fotografía del formulario de incorporación o edición. En Android se abre la cámara del dispositivo. En el emulador, la imagen capturada puede corresponder a la escena virtual de la cámara. La fotografía se puede previsualizar, sustituir o eliminar antes de guardar el libro.

Los cambios se conservan entre sesiones mediante el almacenamiento local de Capacitor. No es necesario crear una cuenta de usuario ni conectarse a un servicio externo para gestionar la biblioteca.

## 8. Contenido de la entrega

El ZIP contiene el código fuente del proyecto, las carpetas `src`, `public` y `android`, los recursos gráficos, tipográficos y sus licencias correspondientes, así como los archivos de configuración y este documento. No incluye las dependencias instaladas ni los archivos compilados; estos se generan siguiendo las instrucciones anteriores.


