// Fixture de datos autocontenido para las pruebas del generador.
// No es contenido de ningún manual real: solo ejercita los tipos de bloque y las
// reglas del generador (marca, dedup de descarga, secciones, capturas, 2 manuales).
export const sampleData = {
  site: {
    tituloSitio: 'Demo',
    anio: '2026',
    version: '1.0',
    subtituloPortada: 'Elige',
    textoPortada: 'Texto de portada',
    marcaNombre: 'Demo Marca',
    marcaSub: 'Manual · Demo',
    logoArchivo: 'logo.png',
    logoAlt: 'Demo',
    logoTexto: 'DM',
    capturaMaxAncho: 640,
    descarga: [
      { tienda: 'App Store', plataforma: 'iOS', url: 'https://a', archivoQR: 'qr-a.png' },
      { tienda: 'Google Play', plataforma: 'Android', url: 'https://g', archivoQR: 'qr-g.png' },
    ],
  },
  manuals: [
    {
      id: 'uno', orden: 1, emoji: '1️⃣', nombreCorto: 'Uno', kicker: 'K1', titulo: 'T1',
      subtitulo: 'S1', descripcion: 'D1', cardDescripcion: 'CD1', cardBullets: ['a', 'b'],
      sections: [
        {
          id: 'uno-alcance', manual: 'uno', orden: 1, titulo: 'Alcance', tocLabel: 'Alcance',
          blocks: [
            { type: 'text', orden: 1, estilo: 'lead', texto: 'Intro **uno**.' },
            { type: 'scope', orden: 2, tipo: 'in', texto: 'Puede A.' },
            { type: 'scope', orden: 3, tipo: 'out', texto: 'No puede B.' },
            { type: 'paso', orden: 4, texto: 'Paso uno.' },
            { type: 'captura', orden: 5, archivo: 'shot-uno.png', tituloPie: 'Pie', pie: 'desc' },
            { type: 'descarga', orden: 6, tienda: 'App Store', plataforma: 'iOS', url: 'https://a', archivoQR: 'qr-a.png' },
            { type: 'descarga', orden: 7, tienda: 'Google Play', plataforma: 'Android', url: 'https://g', archivoQR: 'qr-g.png' },
            { type: 'soporte', orden: 8, tipo: 'email', etiqueta: 'Correo', valor: 'x@y.co', url: '' },
          ],
        },
      ],
    },
    {
      id: 'dos', orden: 2, emoji: '2️⃣', nombreCorto: 'Dos', kicker: 'K2', titulo: 'T2',
      subtitulo: 'S2', descripcion: 'D2', cardDescripcion: 'CD2', cardBullets: ['c'],
      sections: [
        {
          id: 'dos-intro', manual: 'dos', orden: 1, titulo: 'Intro', tocLabel: 'Intro',
          blocks: [
            { type: 'text', orden: 1, estilo: '', texto: 'Texto dos.' },
            { type: 'descarga', orden: 2, tienda: 'App Store', plataforma: 'iOS', url: 'https://a', archivoQR: 'qr-a.png' },
          ],
        },
      ],
    },
  ],
};
