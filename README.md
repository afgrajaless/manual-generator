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
`logoAlt`, `logoTexto`, `modo` y `capturaMaxAncho`. Cada manual puede definir
`cardTitulo` para el título de su tarjeta en el índice (por defecto,
`Manual del <nombreCorto>`).

## Modo `app` / `web` (estilo de las capturas)

El campo `modo` de la hoja `Sitio` indica qué tipo de aplicación documenta el
manual y ajusta cómo se ven las capturas. Es un solo campo con dos efectos:

| `modo` | Para | Ancho de captura por defecto | Marco |
|--------|------|------------------------------|-------|
| `app`  | Aplicación móvil     | 640 px  | Marco de teléfono, galería en rejilla |
| `web`  | Aplicación de escritorio | 1280 px | Marco de navegador, captura a ancho completo |

- Por defecto es `app` (retrocompatible: un manual sin `modo` se comporta como
  antes).
- El generador escribe `class="modo-app"` o `class="modo-web"` en el `<body>`.
  El `styles.css` del repo de contenido trae **ambos** estilos de captura
  (`.modo-app …` y `.modo-web …`); la clase del body decide cuál se aplica.
- `capturaMaxAncho` (opcional) **fuerza** el ancho de optimización y gana sobre
  el default del modo. Úsalo solo para casos particulares; normalmente basta con
  `modo`.

```js
// seed-data.js — ejemplo para una app web de escritorio
site: {
  // ...marca...
  modo: 'web',   // capturas anchas con marco de navegador (1280 px)
}
```

> Nota: si un repo de contenido no tiene los estilos `.modo-web` en su
> `styles.css` (por ejemplo, un manual antiguo), copia el bloque de capturas
> desde un manual que ya los tenga; el generador solo emite la clase, los
> estilos viven en el `styles.css` del repo.

## Desarrollo

```bash
npm install
npm test
```
