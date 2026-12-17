import { libros, crearLibro, crearNota } from './biblioteca.js';

// Catálogo inicial de Tinta y memoria.
// Los datos bibliográficos proceden del catálogo de la práctica.
// Las lecturas, las notas y los formatos digitales son simulados.
const catalogoInicial = [
    {
        titulo: "El hobbit",
        autor: "J. R. R. Tolkien",
        editorial: "Minotauro",
        anioPublicacion: 2022,
        paginas: 288,
        formato: "Libro físico",
        generoPrincipal: "Fantasía",
        generosAdicionales: [
            "Aventuras"
        ],
        sinopsis: "Bilbo Bolsón abandona su tranquila vida para acompañar a Gandalf y a un grupo de enanos en busca de un tesoro custodiado por el dragón Smaug. El viaje le obliga a descubrir su valor y lo lleva hasta un misterioso anillo.",
        estado: "Terminado",
        paginasLeidas: 288,
        porcentajeLeido: 100.0,
        fechaInicio: "2025-01-08",
        fechaFin: "2025-01-20",
        valoracion: 5,
        favorito: true,
        notas: [
            {
                fecha: "2025-01-10T12:00:00.000Z",
                pagina: 45,
                texto: "Me gusta que Bilbo no sea el típico héroe. Su incomodidad al salir de casa hace que resulte cercano."
            },
            {
                fecha: "2025-01-20T12:00:00.000Z",
                pagina: null,
                texto: "El viaje me ha dejado ganas de volver a la Tierra Media."
            }
        ]
    },
    {
        titulo: "Dune",
        autor: "Frank Herbert",
        editorial: "Debolsillo",
        anioPublicacion: 2022,
        paginas: 784,
        formato: "Libro digital",
        generoPrincipal: "Ciencia ficción",
        generosAdicionales: [
            "Aventuras"
        ],
        sinopsis: "La familia Atreides recibe el gobierno de Arrakis, un planeta desértico que alberga una sustancia muy codiciada. Paul Atreides deberá sobrevivir entre conspiraciones y enfrentamientos que amenazan el futuro de su familia.",
        estado: "Leyendo",
        paginasLeidas: 315,
        porcentajeLeido: 40.18,
        fechaInicio: "2026-11-18",
        fechaFin: "",
        valoracion: 0,
        favorito: false,
        notas: [
            {
                fecha: "2026-11-25T12:00:00.000Z",
                pagina: 142,
                texto: "Me interesa especialmente la importancia del agua y cómo condiciona la vida de los habitantes de Arrakis."
            }
        ]
    },
    {
        titulo: "Loba negra",
        autor: "Juan Gómez-Jurado",
        editorial: "Ediciones B",
        anioPublicacion: 2019,
        paginas: 552,
        formato: "Libro digital",
        generoPrincipal: "Misterio y suspense",
        generosAdicionales: [
            "Novela negra",
            "Aventuras"
        ],
        sinopsis: "Antonia Scott y Jon Gutiérrez investigan un caso relacionado con el crimen organizado en la Costa del Sol. La desaparición de una mujer y la amenaza de una asesina desencadenan una persecución peligrosa.",
        estado: "Pendiente",
        paginasLeidas: 0,
        porcentajeLeido: 0.0,
        fechaInicio: "",
        fechaFin: "",
        valoracion: 0,
        favorito: false,
        notas: []
    },
    {
        titulo: "Drácula",
        autor: "Bram Stoker",
        editorial: "Alianza Editorial",
        anioPublicacion: 2020,
        paginas: 608,
        formato: "Libro físico",
        generoPrincipal: "Terror",
        generosAdicionales: [
            "Clásicos"
        ],
        sinopsis: "Jonathan Harker viaja a Transilvania para gestionar los asuntos de un misterioso conde. La verdadera naturaleza de su anfitrión y su llegada a Inglaterra desencadenan una lucha contra una amenaza sobrenatural.",
        estado: "Terminado",
        paginasLeidas: 608,
        porcentajeLeido: 100.0,
        fechaInicio: "2025-10-02",
        fechaFin: "2025-10-28",
        valoracion: 5,
        favorito: true,
        notas: [
            {
                fecha: "2025-10-07T12:00:00.000Z",
                pagina: 96,
                texto: "El formato de cartas y diarios hace que la amenaza resulte más cercana."
            },
            {
                fecha: "2025-10-28T12:00:00.000Z",
                pagina: null,
                texto: "La atmósfera de inquietud funciona incluso cuando no sucede nada abiertamente sobrenatural."
            }
        ]
    },
    {
        titulo: "Don Quijote de la Mancha",
        autor: "Miguel de Cervantes Saavedra",
        editorial: "Alfaguara",
        anioPublicacion: 2015,
        paginas: 1376,
        formato: "Libro físico",
        generoPrincipal: "Clásicos",
        generosAdicionales: [
            "Aventuras",
            "Humor y sátira"
        ],
        sinopsis: "Alonso Quijano, apasionado de los libros de caballerías, decide convertirse en caballero andante. Junto a Sancho Panza recorre los caminos en busca de aventuras, confundiendo la realidad con los ideales de sus lecturas.",
        estado: "Abandonado",
        paginasLeidas: 205,
        porcentajeLeido: 14.9,
        fechaInicio: "2025-08-03",
        fechaFin: "",
        valoracion: 2,
        favorito: false,
        notas: [
            {
                fecha: "2025-08-12T12:00:00.000Z",
                pagina: 205,
                texto: "Me cuesta mantener el ritmo de lectura por el lenguaje de la época. Quizá lo retome más adelante."
            }
        ]
    },
    {
        titulo: "El silencio de la ciudad blanca",
        autor: "Eva García Sáenz de Urturi",
        editorial: "Planeta",
        anioPublicacion: 2016,
        paginas: 480,
        formato: "Libro físico",
        generoPrincipal: "Novela negra",
        generosAdicionales: [
            "Misterio y suspense"
        ],
        sinopsis: "Una serie de asesinatos rituales vuelve a atemorizar a Vitoria. El inspector Unai López de Ayala, conocido como Kraken, deberá investigar la relación entre los crímenes, las tradiciones locales y antiguos secretos.",
        estado: "Terminado",
        paginasLeidas: 480,
        porcentajeLeido: 100.0,
        fechaInicio: "2025-05-01",
        fechaFin: "2025-05-16",
        valoracion: 5,
        favorito: true,
        notas: [
            {
                fecha: "2025-05-05T12:00:00.000Z",
                pagina: 118,
                texto: "La ciudad tiene tanta presencia que casi parece otro personaje."
            },
            {
                fecha: "2025-05-16T12:00:00.000Z",
                pagina: null,
                texto: "Me ha gustado cómo la investigación enlaza las leyendas con la historia familiar."
            }
        ]
    },
    {
        titulo: "La isla del tesoro",
        autor: "Robert Louis Stevenson",
        editorial: "Anaya Infantil y Juvenil",
        anioPublicacion: 2002,
        paginas: 288,
        formato: "Libro físico",
        generoPrincipal: "Aventuras",
        generosAdicionales: [
            "Literatura juvenil",
            "Clásicos"
        ],
        sinopsis: "Jim Hawkins encuentra un mapa que señala el escondite de un tesoro pirata. Se embarca en una expedición en la que las intenciones del astuto Long John Silver pondrán en peligro a la tripulación.",
        estado: "Abandonado",
        paginasLeidas: 76,
        porcentajeLeido: 26.39,
        fechaInicio: "2026-05-02",
        fechaFin: "",
        valoracion: 2,
        favorito: false,
        notas: [
            {
                fecha: "2026-05-08T12:00:00.000Z",
                pagina: 76,
                texto: "Esperaba que la historia me enganchara más. De momento prefiero empezar otro libro."
            }
        ]
    },
    {
        titulo: "Harry Potter y el prisionero de Azkaban",
        autor: "J. K. Rowling",
        editorial: "Salamandra Bolsillo",
        anioPublicacion: 2020,
        paginas: 384,
        formato: "Libro físico",
        generoPrincipal: "Fantasía",
        generosAdicionales: [
            "Literatura juvenil",
            "Aventuras",
            "Misterio y suspense"
        ],
        sinopsis: "Harry regresa a Hogwarts mientras Sirius Black permanece en libertad tras escapar de Azkaban. Los dementores y las revelaciones sobre el pasado de sus padres ponen en duda lo que creía saber de su historia.",
        estado: "Terminado",
        paginasLeidas: 384,
        porcentajeLeido: 100.0,
        fechaInicio: "2025-02-02",
        fechaFin: "2025-02-15",
        valoracion: 5,
        favorito: true,
        notas: []
    },
    {
        titulo: "Sin noticias de Gurb",
        autor: "Eduardo Mendoza",
        editorial: "Seix Barral",
        anioPublicacion: 2014,
        paginas: 192,
        formato: "Libro físico",
        generoPrincipal: "Humor y sátira",
        generosAdicionales: [
            "Ciencia ficción"
        ],
        sinopsis: "Un extraterrestre busca a su compañero Gurb, desaparecido en Barcelona tras adoptar apariencia humana. En su diario registra experiencias disparatadas y observa con desconcierto las costumbres de los habitantes de la ciudad.",
        estado: "Terminado",
        paginasLeidas: 192,
        porcentajeLeido: 100.0,
        fechaInicio: "2026-01-02",
        fechaFin: "2026-01-05",
        valoracion: 4,
        favorito: false,
        notas: []
    },
    {
        titulo: "Los juegos del hambre",
        autor: "Suzanne Collins",
        editorial: "Molino",
        anioPublicacion: 2012,
        paginas: 400,
        formato: "Libro físico",
        generoPrincipal: "Ciencia ficción",
        generosAdicionales: [
            "Distopía",
            "Aventuras",
            "Literatura juvenil"
        ],
        sinopsis: "En Panem, el poder obliga a jóvenes de los distritos a participar en una competición mortal televisada. Katniss Everdeen ocupa voluntariamente el lugar de su hermana y se enfrenta a una lucha por sobrevivir.",
        estado: "Terminado",
        paginasLeidas: 400,
        porcentajeLeido: 100.0,
        fechaInicio: "2025-03-04",
        fechaFin: "2025-03-13",
        valoracion: 4,
        favorito: true,
        notas: [
            {
                fecha: "2025-03-06T12:00:00.000Z",
                pagina: 84,
                texto: "Lo más inquietante es que el espectáculo se haya convertido en algo normal para la población."
            },
            {
                fecha: "2025-03-13T12:00:00.000Z",
                pagina: null,
                texto: "Katniss me interesa más por sus decisiones difíciles que por la competición en sí."
            }
        ]
    },
    {
        titulo: "Una habitación propia",
        autor: "Virginia Woolf",
        editorial: "Austral",
        anioPublicacion: 2016,
        paginas: 160,
        formato: "Libro digital",
        generoPrincipal: "Ensayo",
        generosAdicionales: [],
        sinopsis: "Virginia Woolf examina las circunstancias históricas y económicas que han dificultado el acceso de las mujeres a la literatura. Defiende la independencia económica y un espacio propio como condiciones de libertad creativa.",
        estado: "Leyendo",
        paginasLeidas: 64,
        porcentajeLeido: 40.0,
        fechaInicio: "2026-12-05",
        fechaFin: "",
        valoracion: 0,
        favorito: false,
        notas: []
    },
    {
        titulo: "Cadáver exquisito",
        autor: "Agustina Bazterrica",
        editorial: "Alfaguara",
        anioPublicacion: 2018,
        paginas: 256,
        formato: "Libro digital",
        generoPrincipal: "Terror",
        generosAdicionales: [
            "Distopía",
            "Ciencia ficción"
        ],
        sinopsis: "En una sociedad donde el consumo de carne animal se ha prohibido, el canibalismo se convierte en una industria legal. Marcos Tejo trabaja dentro de un sistema que ha despojado a parte de la población de su condición humana.",
        estado: "Terminado",
        paginasLeidas: 256,
        porcentajeLeido: 100.0,
        fechaInicio: "2026-04-04",
        fechaFin: "2026-04-11",
        valoracion: 4,
        favorito: false,
        notas: [
            {
                fecha: "2026-04-06T12:00:00.000Z",
                pagina: 72,
                texto: "El lenguaje cotidiano con el que se describe la industria me parece especialmente perturbador."
            },
            {
                fecha: "2026-04-11T12:00:00.000Z",
                pagina: null,
                texto: "Me ha hecho pensar en lo fácilmente que se normaliza la crueldad cuando forma parte de un sistema."
            }
        ]
    },
    {
        titulo: "Cien años de soledad",
        autor: "Gabriel García Márquez",
        editorial: "Debolsillo",
        anioPublicacion: 2003,
        paginas: 496,
        formato: "Libro físico",
        generoPrincipal: "Clásicos",
        generosAdicionales: [
            "Fantasía"
        ],
        sinopsis: "Varias generaciones de la familia Buendía protagonizan la historia de Macondo, un pueblo donde lo extraordinario forma parte de la vida cotidiana. Sus amores, guerras y obsesiones trazan una historia marcada por la soledad.",
        estado: "Leyendo",
        paginasLeidas: 167,
        porcentajeLeido: 33.67,
        fechaInicio: "2026-11-22",
        fechaFin: "",
        valoracion: 0,
        favorito: false,
        notas: []
    },
    {
        titulo: "El código Da Vinci",
        autor: "Dan Brown",
        editorial: "Planeta",
        anioPublicacion: 2025,
        paginas: 624,
        formato: "Libro digital",
        generoPrincipal: "Misterio y suspense",
        generosAdicionales: [
            "Aventuras"
        ],
        sinopsis: "El asesinato del conservador del Louvre lleva a Robert Langdon y Sophie Neveu a descifrar enigmas ocultos en obras de arte. Sus pesquisas los acercan a un secreto religioso protegido durante siglos.",
        estado: "Terminado",
        paginasLeidas: 624,
        porcentajeLeido: 100.0,
        fechaInicio: "2026-02-05",
        fechaFin: "2026-02-22",
        valoracion: 4,
        favorito: false,
        notas: []
    },
    {
        titulo: "Seis de cuervos",
        autor: "Leigh Bardugo",
        editorial: "Hidra",
        anioPublicacion: 2016,
        paginas: 544,
        formato: "Libro digital",
        generoPrincipal: "Fantasía",
        generosAdicionales: [
            "Aventuras",
            "Literatura juvenil"
        ],
        sinopsis: "Kaz Brekker reúne a cinco compañeros con habilidades extraordinarias para realizar una misión que podría hacerles ricos. Sus diferencias, secretos y enemigos convierten el encargo en una aventura de alto riesgo.",
        estado: "Leyendo",
        paginasLeidas: 188,
        porcentajeLeido: 34.56,
        fechaInicio: "2026-12-01",
        fechaFin: "",
        valoracion: 0,
        favorito: false,
        notas: [
            {
                fecha: "2026-12-08T12:00:00.000Z",
                pagina: 156,
                texto: "Me gusta cómo se va descubriendo el pasado de los personajes poco a poco. Kaz sigue siendo difícil de descifrar."
            }
        ]
    },
    {
        titulo: "Matilda",
        autor: "Roald Dahl",
        editorial: "Alfaguara",
        anioPublicacion: 2014,
        paginas: 248,
        formato: "Libro físico",
        generoPrincipal: "Literatura infantil",
        generosAdicionales: [
            "Fantasía",
            "Humor y sátira",
            "Aventuras"
        ],
        sinopsis: "Matilda es una niña inteligente que encuentra refugio en los libros frente a la incomprensión familiar. En la escuela descubre una habilidad inesperada y encuentra una aliada para enfrentarse a su temible directora.",
        estado: "Terminado",
        paginasLeidas: 248,
        porcentajeLeido: 100.0,
        fechaInicio: "2026-07-01",
        fechaFin: "2026-07-08",
        valoracion: 4,
        favorito: false,
        notas: []
    },
    {
        titulo: "El sueño eterno",
        autor: "Raymond Chandler",
        editorial: "Alianza Editorial",
        anioPublicacion: 2012,
        paginas: 288,
        formato: "Libro físico",
        generoPrincipal: "Novela negra",
        generosAdicionales: [
            "Misterio y suspense"
        ],
        sinopsis: "Philip Marlowe recibe el encargo de investigar un chantaje relacionado con la hija de un anciano general. El caso lo adentra en una compleja red de delitos y corrupción en Los Ángeles.",
        estado: "Pendiente",
        paginasLeidas: 0,
        porcentajeLeido: 0.0,
        fechaInicio: "",
        fechaFin: "",
        valoracion: 0,
        favorito: false,
        notas: []
    },
    {
        titulo: "El caso Bourne",
        autor: "Robert Ludlum",
        editorial: "Debolsillo",
        anioPublicacion: 2003,
        paginas: 576,
        formato: "Libro digital",
        generoPrincipal: "Aventuras",
        generosAdicionales: [
            "Misterio y suspense"
        ],
        sinopsis: "Un hombre herido es rescatado del mar sin recordar su identidad. Sus habilidades y las pocas pistas sobre su pasado lo arrastran a una red de espionaje en la que deberá descubrir quién es antes de que lo eliminen.",
        estado: "Abandonado",
        paginasLeidas: 141,
        porcentajeLeido: 24.48,
        fechaInicio: "2026-06-07",
        fechaFin: "",
        valoracion: 1,
        favorito: false,
        notas: [
            {
                fecha: "2026-06-15T12:00:00.000Z",
                pagina: 141,
                texto: "No he conseguido conectar con el protagonista y la trama me resulta algo confusa."
            }
        ]
    },
    {
        titulo: "Veinte poemas de amor y una canción desesperada",
        autor: "Pablo Neruda",
        editorial: "Austral",
        anioPublicacion: 2017,
        paginas: 176,
        formato: "Libro físico",
        generoPrincipal: "Poesía",
        generosAdicionales: [],
        sinopsis: "La colección explora el amor, el deseo, la ausencia y la pérdida mediante imágenes sensoriales. La naturaleza y el paisaje acompañan las emociones del poeta, desde el enamoramiento hasta la separación.",
        estado: "Pendiente",
        paginasLeidas: 0,
        porcentajeLeido: 0.0,
        fechaInicio: "",
        fechaFin: "",
        valoracion: 0,
        favorito: false,
        notas: []
    },
    {
        titulo: "Tormenta de espadas",
        autor: "George R. R. Martin",
        editorial: "Plaza & Janés",
        anioPublicacion: 2023,
        paginas: 1176,
        formato: "Libro físico",
        generoPrincipal: "Fantasía",
        generosAdicionales: [
            "Aventuras"
        ],
        sinopsis: "Las grandes casas de Poniente siguen disputándose el Trono de Hierro entre alianzas y traiciones. Mientras una amenaza se aproxima más allá del Muro, Daenerys Targaryen prosigue su camino hacia los Siete Reinos.",
        estado: "Pendiente",
        paginasLeidas: 0,
        porcentajeLeido: 0.0,
        fechaInicio: "",
        fechaFin: "",
        valoracion: 0,
        favorito: false,
        notas: []
    },
    {
        titulo: "La casa de Bernarda Alba",
        autor: "Federico García Lorca",
        editorial: "Austral",
        anioPublicacion: 2015,
        paginas: 176,
        formato: "Libro físico",
        generoPrincipal: "Teatro",
        generosAdicionales: [],
        sinopsis: "Tras enviudar, Bernarda Alba impone a sus cinco hijas un largo luto que las mantiene recluidas. Su autoridad y las convenciones sociales chocan con el deseo de libertad de las jóvenes.",
        estado: "Pendiente",
        paginasLeidas: 0,
        porcentajeLeido: 0.0,
        fechaInicio: "",
        fechaFin: "",
        valoracion: 0,
        favorito: false,
        notas: []
    },
    {
        titulo: "Marie Curie",
        autor: "Adela Muñoz Páez",
        editorial: "Debate",
        anioPublicacion: 2020,
        paginas: 336,
        formato: "Libro físico",
        generoPrincipal: "Biografía y autobiografía",
        generosAdicionales: [
            "Divulgación científica",
            "Historia"
        ],
        sinopsis: "Adela Muñoz Páez reconstruye la trayectoria de Marie Curie, desde su juventud en Polonia hasta sus investigaciones sobre la radiactividad y sus dos premios Nobel. Explora su vida personal y los obstáculos que afrontó en el ámbito científico.",
        estado: "Terminado",
        paginasLeidas: 336,
        porcentajeLeido: 100.0,
        fechaInicio: "2026-09-10",
        fechaFin: "2026-09-25",
        valoracion: 5,
        favorito: true,
        notas: [
            {
                fecha: "2026-09-14T12:00:00.000Z",
                pagina: 83,
                texto: "Me interesa conocer las dificultades de Curie para poder dedicarse a la ciencia."
            },
            {
                fecha: "2026-09-25T12:00:00.000Z",
                pagina: null,
                texto: "Quiero buscar más lecturas sobre las mujeres que contribuyeron a la historia de la química."
            }
        ]
    }
];

// Incorporamos los datos al modelo de la biblioteca.
// La comprobación del primer inicio y el guardado se realizarán
// desde el módulo de almacenamiento.
export function cargarCatalogoInicial() {

    if (libros.length !== 0) {
        return false;
    }

    for (let i = 0; i < catalogoInicial.length; i++) {

        let datos = catalogoInicial[i];
        let libro = crearLibro(datos.titulo, datos.autor, datos.generoPrincipal);

        libro.editorial = datos.editorial;
        libro.anioPublicacion = datos.anioPublicacion;
        libro.paginas = datos.paginas;
        libro.formato = datos.formato;
        libro.generosAdicionales = datos.generosAdicionales.slice();
        libro.sinopsis = datos.sinopsis;

        // Las portadas y reseñas quedan vacías, como en el modelo original.
        libro.estado = datos.estado;
        libro.paginasLeidas = datos.paginasLeidas;
        libro.porcentajeLeido = datos.porcentajeLeido;
        libro.fechaInicio = datos.fechaInicio;
        libro.fechaFin = datos.fechaFin;
        libro.valoracion = datos.valoracion;
        libro.favorito = datos.favorito;

        // Recuperamos el texto, la página y la fecha de cada anotación.
        for (let j = 0; j < datos.notas.length; j++) {

            let datosNota = datos.notas[j];
            let nota = crearNota(libro, datosNota.texto, datosNota.pagina);
            nota.fecha = datosNota.fecha;
            libro.notas.push(nota);

        }

        libros.push(libro);

    }

    return true;

}
