export const REPO = 'https://github.com/stkabir/el-buscador';
export const DOWNLOAD = `${REPO}/releases/latest/download/el-buscador-amd64-installer.exe`;

export type Tag = { label: string; tone?: 'safe' | 'review' | 'keep' };

export type Section = {
  id: string;
  rail: string;
  eyebrow: string;
  title: string;
  body: string;
  tags?: Tag[];
  counter?: { value: number; unit: string; label: string };
  cta?: boolean;
};

// Orden = orden del vuelo. Cada entrada tiene una zona 3D con el mismo índice en world.ts.
export const sections: Section[] = [
  {
    id: 'inicio',
    rail: 'Inicio',
    eyebrow: 'Analizador de disco para Windows',
    title: 'Mira qué ocupa tu disco.',
    body: 'El Buscador escanea, te muestra lo que más pesa y te explica qué puedes borrar con seguridad.',
    cta: true,
  },
  {
    id: 'escanea',
    rail: 'Escanea',
    eyebrow: '01 · Escanea',
    title: 'Un clic y recorre todo el disco.',
    body: 'Funciona con cualquier disco fijo. Como administrador lee el índice NTFS y termina en segundos. Nunca abre archivos que solo están en la nube, así que no dispara descargas.',
    tags: [{ label: 'Índice NTFS' }, { label: 'Discos fijos' }, { label: 'Sin descargas de la nube' }],
  },
  {
    id: 'mapa',
    rail: 'Mapa',
    eyebrow: '02 · Entiende',
    title: 'Lo pesado, a la vista.',
    body: 'Lista lo que más ocupa, por carpeta o por tipo, y lo dibuja en un mapa. Te dice qué creció desde el escaneo anterior y qué no abres hace meses.',
    tags: [{ label: 'Mapa' }, { label: 'Por tipo' }, { label: 'Qué creció' }, { label: 'Sin abrir hace mucho' }],
  },
  {
    id: 'buscar',
    rail: 'Buscar',
    eyebrow: 'Buscar',
    title: 'Encuéntralo al escribir.',
    body: 'Busca por nombre en todo el disco mientras escribes. También dentro de archivos de texto y de código, sin abrir lo que está solo en la nube.',
    tags: [{ label: 'Por nombre' }, { label: 'Por contenido' }, { label: 'Filtros de tamaño y tipo' }],
  },
  {
    id: 'semaforo',
    rail: 'Semáforo',
    eyebrow: '03 · Decide',
    title: 'Seguro, Revisar o No tocar.',
    body: 'Cada recomendación explica el motivo. Lo que git rastrea nunca se marca como seguro.',
    tags: [
      { label: '✓ Seguro', tone: 'safe' },
      { label: '! Revisar', tone: 'review' },
      { label: '✕ No tocar', tone: 'keep' },
    ],
  },
  {
    id: 'dev',
    rail: 'Basura dev',
    eyebrow: 'Para devs',
    title: 'La basura de desarrollo, encontrada.',
    body: 'node_modules, .next, dist y cachés de herramientas. Sabe cuáles se regeneran y cuáles conviene revisar.',
    tags: [{ label: 'node_modules' }, { label: '.next' }, { label: 'dist' }, { label: 'cachés' }],
  },
  {
    id: 'duplicados',
    rail: 'Duplicados',
    eyebrow: 'Duplicados',
    title: 'El mismo archivo, dos veces.',
    body: 'Compara por tamaño y luego por contenido con BLAKE3. Tú eliges qué copia conservar, también por carpetas.',
    tags: [{ label: 'BLAKE3' }, { label: 'Conservar por carpeta' }],
  },
  {
    id: 'fotos',
    rail: 'Fotos',
    eyebrow: 'Fotos similares',
    title: 'Parecidas, aunque no idénticas.',
    body: 'Junta las fotos que se ven igual aunque cambien de tamaño o de compresión. Sugiere conservar la más grande y vuelve a comparar antes de mover nada.',
    tags: [{ label: 'JPG · PNG · WebP' }, { label: 'Huella perceptual' }, { label: 'Sugiere cuál conservar' }],
  },
  {
    id: 'limpieza',
    rail: 'Limpieza',
    eyebrow: 'Limpieza',
    title: 'Tú confirmas. Nada se borra solo.',
    body: 'Manda a la papelera o ejecuta el comando oficial de la herramienta, que te muestra antes. En carpetas sincronizadas libera espacio sin borrar nada de la nube.',
    counter: { value: 23.4, unit: 'GB', label: 'a la papelera' },
  },
  {
    id: 'rendimiento',
    rail: 'Rendimiento',
    eyebrow: 'Rendimiento',
    title: 'Tu PC más ágil, con deshacer.',
    body: 'Da de baja apps que arrancan con Windows y ajusta animaciones, transparencia o el plan de energía. Cada cambio pide confirmación y se puede deshacer.',
    tags: [{ label: 'Apps de inicio' }, { label: 'Ajustes de Windows' }, { label: 'Deshacer', tone: 'safe' }],
  },
  {
    id: 'descarga',
    rail: 'Descarga',
    eyebrow: 'Open source · GPL-3.0',
    title: 'Recupera tu espacio.',
    body: 'Gratis y abierto. Su única conexión es preguntar a GitHub si hay versión nueva, y cada actualización se verifica con una firma.',
    cta: true,
  },
];

// Preguntas al final del recorrido. Cada respuesta se entiende sola, sin leer el resto de la página.
export const faqs: { q: string; a: string }[] = [
  {
    q: '¿Qué es El Buscador?',
    a: 'El Buscador es un analizador de disco gratuito y de código abierto para Windows 10 y 11. Escanea tus discos, muestra qué carpetas y archivos ocupan más espacio y explica qué puedes borrar con seguridad. También encuentra archivos duplicados, fotos parecidas y basura de desarrollo. Lo hace Stay True.',
  },
  {
    q: '¿El Buscador borra archivos por su cuenta?',
    a: 'No. Tú confirmas cada limpieza. El Buscador manda los archivos a la papelera o, en las cachés, ejecuta el comando oficial de la herramienta, que te muestra antes.',
  },
  {
    q: '¿Puedo borrar la carpeta node_modules?',
    a: 'Casi siempre: se vuelve a crear al instalar las dependencias del proyecto. El Buscador encuentra tus carpetas node_modules, .next, dist y cachés, y marca cada una como Seguro, Revisar o No tocar, con el motivo. Lo que git rastrea nunca se marca como seguro.',
  },
  {
    q: '¿Es gratis?',
    a: 'Sí. El Buscador es gratis y de código abierto, con licencia GPL-3.0. El código y todas las versiones están en GitHub. Sigue en desarrollo.',
  },
  {
    q: '¿Se conecta a internet?',
    a: 'Solo para preguntar a GitHub si hay una versión nueva. Nada se instala sin tu clic, y cada actualización se verifica con una firma.',
  },
  {
    q: '¿En qué equipos funciona?',
    a: 'En computadoras con Windows 10 u 11, en español e inglés. Escanea cualquier disco fijo. Si lo abres como administrador, lee el índice NTFS y termina en segundos.',
  },
];
