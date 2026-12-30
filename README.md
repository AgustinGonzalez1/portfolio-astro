# Portafolio Personal

Este repositorio contiene el código de mi portafolio profesional. El sitio muestra mis proyectos, experiencia laboral y otras habilidades que he adquirido a lo largo de mi carrera.

## Características principales

- **Astro 7** para generar páginas estáticas con JavaScript solo donde hace falta.
- **TypeScript** para un código más seguro y mantenible.
- **Tailwind CSS** con un diseño responsivo desde el primer momento.
- **OGL**, una librería WebGL liviana, para la espiral de trabajos alrededor de la V de vidrio.
- **Recorrido de trabajos** con scroll, arrastre, flechas del teclado o botones.
- **Alternativas incluidas**: sin WebGL 2 se muestran las capturas, sin JavaScript se listan todos los trabajos y con movimiento reducido no hay animaciones automáticas.
- **Imágenes optimizadas con Astro**: AVIF con alternativa WebP y tamaños adaptados a la pantalla.
- **Fuentes servidas desde el sitio** y precargadas para acelerar el primer renderizado.
- Información personal, proyectos, aportes, experiencia y habilidades centralizada en `src/data` para facilitar su edición.
- Páginas en español con títulos, descripciones, URL canónica y metadatos para compartir el portfolio.

## Instalación

Requiere **Node.js 24.x** y npm. La versión está indicada en `.nvmrc` y `package.json`.

1. Clona este repositorio y entra en su carpeta.
2. Si usás nvm, seleccioná la versión del proyecto:

```bash
nvm install
nvm use
```

3. Instalá las dependencias según `package-lock.json`:

```bash
npm ci
```

Si no usás nvm, instalá Node.js 24.x antes de ejecutar `npm ci`. Usá también Node.js 24.x en el entorno de despliegue.

## Uso durante el desarrollo

Inicia el servidor de desarrollo con:

```bash
npm run dev
```

El sitio estará disponible en `http://localhost:4321`.

## Compilar para producción

Para comprobar TypeScript en los archivos `.ts` y `.astro`, ejecuta:

```bash
npm run check
```

Para generar la versión optimizada ejecuta el siguiente comando, que también comprueba los tipos antes de compilar:

```bash
npm run build
```

Luego puedes revisar el resultado con:

```bash
npm run preview
```

## Scripts disponibles

| Comando | Descripción |
| ------- | ----------- |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run check` | Revisa TypeScript y los componentes Astro |
| `npm run build` | Comprueba los tipos y compila el sitio en `dist/` |
| `npm run preview` | Previsualiza la versión compilada |
| `npm run astro` | Acceso a la CLI de Astro |

## Estructura del proyecto

```
portfolio-astro/
├── public/                # Iconos, imagen para compartir y CV
├── src/
│   ├── assets/            # Fotos, capturas y logos originales
│   ├── components/        # Componentes Astro
│   ├── data/              # Perfil, redes y contenido del portfolio
│   ├── layouts/           # Plantillas base de las páginas
│   ├── pages/             # Rutas del sitio
│   ├── scripts/           # Navegación entre trabajos y escena 3D
│   ├── styles/            # Estilos globales
│   └── types/             # Definiciones de TypeScript
├── .nvmrc                 # Versión de Node para desarrollo
└── astro.config.mjs       # Configuración de Astro y Tailwind
```

## Personalización

Los datos personales y las colecciones se editan en `src/data/`:

- `profile.ts`: nombre, ubicación, foto, texto alternativo de la foto y CV.
- `socials.ts`: LinkedIn, GitHub, Instagram, YouTube (MrCodigos) y correo.
- `projects.ts`: proyectos, con descripción breve, captura, año, stack y enlace.
- `contributions.ts`: aportes profesionales, con descripción breve, stack, enlace y captura opcional. Sin captura, la placa muestra el stack.
- `experience.ts`: experiencia laboral, con rol y fechas. Si omitís `endDate`, se muestra como trabajo actual.
- `skills.ts`: tecnologías agrupadas en Front-end, Back-end, Datos y Herramientas.

Los textos propios de cada sección se editan en su componente: `Hero.astro`, `Works.astro`, `About.astro`, `Experience.astro` y `Contact.astro`.

Las capturas de los trabajos van en `src/assets/work/` y se importan desde los datos. Las imágenes sin referencias no se incluyen en el sitio generado.

La ruta anterior `/about` redirige a la sección "Sobre mí" de la portada (`astro.config.mjs`).

### Escena 3D

- `src/scripts/works.ts`: relación entre el scroll y el trabajo actual, botones, teclado y arrastre.
- `src/scripts/helix.ts`: escena con OGL. Los colores están en `palette`; las posiciones, en `spiral`, `closeUp` y `glassPlacement`.
- `src/scripts/main.ts`: arranque. La escena se descarga aparte, sin demorar el contenido.
- `src/assets/glass-v.json`: puntos y triángulos de la V.

Los títulos con `data-glass` se copian al lienzo para que el vidrio los refracte; el texto real sigue en el HTML.

### Estilos y tipografía

Los estilos y los colores están en `src/styles/global.css`. Familjen Grotesk se configura con la API de fuentes de Astro en `astro.config.mjs`: se descarga al compilar y se sirve desde el propio sitio.

La URL pública está definida en `site` dentro de `astro.config.mjs`. `Layout.astro` genera los metadatos compartidos.

El logo está en `Navbar.astro`. Sus otras versiones son `favicon.svg`, `favicon.png` (32 × 32), `apple-touch-icon.png` (180 × 180) y `og-image.png` (1200 × 630, captura de la portada).

---

¡Si este proyecto te resulta útil, no olvides dejar una **estrellita** en GitHub para apoyar!
