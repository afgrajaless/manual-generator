# manual-generator

Generador de manuales de usuario web (sitios HTML estáticos) a partir de un libro
Excel. La estructura y el contenido del manual se definen en hojas del libro
(`Sitio`, `Manual`, `Secciones` y hojas de bloques: `Textos`, `Pasos`, `Capturas`,
`Callouts`, `FAQ`, `Soporte`, `Descarga`, etc.); el generador optimiza las capturas
con `sharp` y emite el `index.html` más una página por manual.

Se usa como dependencia de cada repositorio de contenido (un repo por manual).

## Uso

En un repositorio de contenido (que contiene `seed-data.js`, `styles.css`,
`captures/` y `assets/`):

```bash
npm install github:afgrajaless/manual-generator
```

En `package.json` del repo de contenido:

```json
{
  "scripts": {
    "seed": "manual-seed",
    "build": "manual-build"
  }
}
```

- `manual-seed [dir]` — genera `<dir>/manual.xlsx` a partir de `<dir>/seed-data.js`
  (por defecto, el directorio actual). El `seed-data.js` es el modelo de datos del
  manual en JavaScript, legible y versionable.
- `manual-build [dir]` — construye el sitio: lee `<dir>/manual.xlsx`, optimiza las
  capturas de `<dir>/captures/` hacia `<dir>/assets/` y escribe el `index.html` y
  una página por manual en `<dir>`.

## Estructura esperada del repo de contenido

```
mi-manual/
├─ seed-data.js     # modelo de datos del manual (fuente)
├─ manual.xlsx      # generado por manual-seed
├─ styles.css       # sistema visual
├─ captures/        # capturas de pantalla (fuente)
├─ assets/          # logos + capturas optimizadas (generadas)
└─ index.html + *.html   # sitio generado por manual-build
```

## Hojas del libro / campos de marca

La hoja `Sitio` define la marca del sitio: `tituloSitio`, `anio`, `version`,
`subtituloPortada`, `textoPortada`, `marcaNombre`, `marcaSub`, `logoArchivo`,
`logoAlt`, `logoTexto` y `capturaMaxAncho` (ancho máximo de optimización de las
capturas, por defecto 640). Cada manual puede definir `cardTitulo` para el título
de su tarjeta en el índice (por defecto, `Manual del <nombreCorto>`).

## Desarrollo

```bash
npm install
npm test
```
