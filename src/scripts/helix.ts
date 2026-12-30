/**
 * Espiral de trabajos alrededor de la V de vidrio.
 *
 * Un único lienzo fijo queda detrás del texto. En cada cuadro se dibuja:
 * 1. Lo que está detrás de la V (títulos y placas), en una textura.
 * 2. La V, que refracta esa textura.
 * 3. Las placas que pasan por delante.
 */
import {
  Camera,
  Geometry,
  Mesh,
  Plane,
  Program,
  Renderer,
  RenderTarget,
  Texture,
  Transform,
} from "ogl";
import glassShape from "../assets/glass-v.json";
import { articles, canMove, clamp, position, section, travel } from "./works";

const palette = {
  background: "#1e1240",
  ink: "#f0e8ff",
  plateBack: "#6b4ab8",
  glass: ["#f6e9ff", "#bf97ff"],
  reflection: ["#3a2180", "#ffd0c2"],
  /** Fondo y texto de las placas sin captura. */
  posters: [
    ["#c6a4ff", "#1e1240"],
    ["#ffc9b8", "#38226f"],
    ["#5a35b0", "#f0e8ff"],
  ],
};

const MOBILE = 820;
const CAMERA_DISTANCE = 620;
const FIELD_OF_VIEW = 24;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [
    number,
    number,
    number,
  ];

const titleVertex = /* glsl */ `#version 300 es
in vec3 position;
in vec2 uv;
uniform mat4 modelViewMatrix, projectionMatrix;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

const titleFragment = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D map;
in vec2 vUv;
out vec4 fragColor;
void main() { fragColor = texture(map, vUv); }`;

const plateVertex = /* glsl */ `#version 300 es
in vec3 position;
in vec2 uv;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform float bend, width, speed, time;
out vec2 vUv;
out float shade, depth;

vec3 curve(vec2 p) {
  float x = p.x * width, z = 0.;
  if (abs(bend) > .00002) {
    z = (cos(bend * x) - 1.) / bend;
    x = sin(bend * x) / bend;
  }
  z += sin(p.x * 4. + time * .8) * width * .012;
  z += sin(p.x * 3.1416 + 1.57) * speed * width * .3;
  float y = p.y + sin(p.x * 3. + time * .6) * .008 + p.x * speed * .12;
  return vec3(x / width, y, z / width);
}

void main() {
  vUv = uv;
  vec3 p = curve(position.xy);
  vec3 dx = curve(position.xy + vec2(.01, 0.)) - p;
  vec3 dy = curve(position.xy + vec2(0., .01)) - p;
  vec3 n = normalize(mat3(modelMatrix) * normalize(cross(dx, dy)));
  shade = n.x * .42 + n.y * .35;
  vec4 world = modelMatrix * vec4(p, 1.);
  depth = world.z;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const plateFragment = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D map;
uniform float aspect, glassDepth, side, opacity, fog;
uniform vec3 backColor, fogColor;
in vec2 vUv;
in float shade, depth;
out vec4 fragColor;

void main() {
  // side: 1 dibuja lo que está detrás de la V; -1, lo que está delante.
  if (side > .5 && depth > glassDepth) discard;
  if (side < -.5 && depth <= glassDepth) discard;

  const float ratio = 1.6;
  vec2 u = vUv;
  if (aspect > ratio) {
    u.x = u.x * ratio / aspect + (aspect > 2.2 ? (1. - ratio / aspect) * .5 : 0.);
  } else {
    u.y = 1. - (1. - u.y) * aspect / ratio;
  }

  // Esquinas redondeadas
  vec2 q = abs(vUv - .5) * vec2(ratio, 1.) - vec2(ratio, 1.) * .5 + .04;
  float edge = length(max(q, 0.)) - .04;
  float blur = max(fwidth(edge), .0015);

  vec3 color = texture(map, u).rgb * clamp(.96 + shade, .45, 1.08);
  if (!gl_FrontFacing) color = mix(color, backColor, .62);
  color = mix(color, fogColor, fog);
  fragColor = vec4(color, (1. - smoothstep(-blur, blur, edge)) * opacity);
}`;

const glassVertex = /* glsl */ `#version 300 es
in vec3 position, normal;
uniform mat4 modelViewMatrix, projectionMatrix;
uniform mat3 normalMatrix;
out vec3 vNormal, vView;
void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.);
  vNormal = normalize(normalMatrix * normal);
  vView = view.xyz;
  gl_Position = projectionMatrix * view;
}`;

const backfaceFragment = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal;
out vec4 fragColor;
void main() { fragColor = vec4(normalize(vNormal), 1.); }`;

const glassFragment = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal, vView;
out vec4 fragColor;
uniform sampler2D scene, backfaces;
uniform vec2 resolution;
uniform vec3 tintA, tintB, skyA, skyB;

void main() {
  vec2 u = gl_FragCoord.xy / resolution;
  vec3 n = normalize(vNormal), v = normalize(vView);
  vec3 q = normalize(n - texture(backfaces, u).xyz * .55);
  float fresnel = pow(1. - max(0., dot(n, -v)), 3.);

  // Refracción con dispersión: cada muestra desvía un color distinto.
  vec3 color = vec3(0.), total = vec3(0.);
  float ratio = resolution.y / resolution.x;
  for (int i = 0; i < 14; i++) {
    float k = float(i) / 13.;
    vec3 r = refract(v, q, 1. / (1.16 + k * .17));
    vec2 offset = r.xy * vec2(ratio, 1.) * (.24 + .02 * k);
    vec3 weight = clamp(vec3(1. - k * 2.2, 1. - abs(k - .5) * 2.6, 1. - abs(k - 1.) * 2.2), 0., 1.);
    color += texture(scene, clamp(u + offset, .002, .998)).rgb * weight;
    total += weight;
  }
  color /= total;

  float thickness = clamp(length(q.xy) * 1.15, 0., 1.);
  color = color * mix(tintA, tintB, thickness) + tintB * .1 * (.35 + thickness);

  vec3 r = reflect(v, n);
  vec3 sky = mix(skyA, skyB, smoothstep(-.2, .8, r.y));
  sky += smoothstep(.86, .97, sin(r.x * 5. + r.y * 3.)) * .8;
  color = mix(color, sky, .07 + .62 * fresnel);
  color += pow(max(0., dot(r, normalize(vec3(-.45, .7, .55)))), 60.) * .9;
  fragColor = vec4(color, 1.);
}`;

/** Placa tipográfica para los trabajos sin captura. */
const drawPoster = (text: string, index: number, font: string) => {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 800;
  const context = canvas.getContext("2d")!;
  const [background, ink] = palette.posters[index % palette.posters.length];
  context.fillStyle = background;
  context.fillRect(0, 0, 1280, 800);
  context.fillStyle = ink;
  context.font = `400 168px ${font}`;
  context.letterSpacing = "-9px";

  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && context.measureText(joined).width < 1180) {
      lines[lines.length - 1] = joined;
    } else {
      lines.push(word);
    }
  }
  lines.forEach((line, i) =>
    context.fillText(line, 48, 740 - (lines.length - 1 - i) * 160),
  );
  return canvas;
};

const loadPlate = async (article: HTMLElement, index: number, font: string) => {
  const source = article.querySelector<HTMLImageElement>(".work-shot")?.src;
  if (!source) return drawPoster(article.dataset.stack ?? "", index, font);
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
};

type Placement = {
  x: number;
  y: number;
  z: number;
  turn: number;
  size: number;
  bend: number;
  opacity: number;
  fog: number;
};

type View = {
  /** Trabajo actual, con decimales. */
  focus: number;
  spin: number;
  width: number;
  height: number;
  mobile: boolean;
  contact: boolean;
};

/** Espiral completa: portada y contacto. */
const spiral = (index: number, view: View): Placement => {
  const scale = view.mobile ? 0.36 : view.contact ? 0.74 : 0.8;
  const angle = index * 0.72 + view.spin * 1.4;
  const radius = 112 * scale;
  const center = view.mobile ? 0.05 : view.contact ? 0.24 : 0.25;
  const lift = view.contact ? (view.mobile ? -0.03 : 0.12) : 0;
  return {
    x: Math.sin(angle) * radius + center * view.width,
    y: ((articles.length - 1) / 2 - index) * 16 * scale + lift * view.height,
    z: Math.cos(angle) * radius,
    turn: angle,
    size: 98 * scale,
    bend: 1 / radius,
    opacity: 1,
    fog: Math.cos(angle) < 0 ? 0.28 : 0,
  };
};

/** Espiral de cerca: el trabajo actual queda al frente. */
const closeUp = (index: number, view: View): Placement => {
  const scale = view.mobile ? 0.42 : 1;
  const distance = index - view.focus;
  const angle = distance * 0.98;
  const radius = 118 * scale;
  const hidden = view.mobile
    ? (distance - 0.55) * 2.4 // en móvil, las de abajo taparían el texto
    : Math.abs(distance) - 3.6;
  return {
    x: Math.sin(angle) * radius + (view.mobile ? 0 : 0.2) * view.width,
    y: -distance * 60 * scale + (view.mobile ? 0.21 : 0) * view.height,
    z: Math.cos(angle) * radius,
    turn: angle,
    size: 150 * scale,
    bend: 0.8 / radius,
    opacity: clamp(1 - Math.max(0, hidden)),
    fog: Math.cos(angle) < 0 ? 0.3 : 0,
  };
};

const glassPlacement = (view: View, progress: number) => {
  const { mobile, contact } = view;
  const lift = contact ? (mobile ? -0.03 : 0.12) : mobile ? 0.17 * progress : 0;
  return {
    x:
      (mobile
        ? 0.05 * (1 - progress)
        : mix(contact ? 0.24 : 0.25, 0.2, progress)) * view.width,
    y: lift * view.height,
    scale: mix(
      mobile ? 0.36 : contact ? 0.74 : 0.8,
      mobile ? 0.5 : 1.02,
      progress,
    ),
    turn: -0.35 + view.focus * 0.5 * progress,
  };
};

/** La V en 3D, con una normal por cara para que se vean las aristas. */
const createGlassGeometry = (gl: Renderer["gl"]) => {
  const { points, triangles } = glassShape;
  const position = new Float32Array(triangles.length * 3);
  const normal = new Float32Array(triangles.length * 3);
  triangles.forEach((point, i) =>
    position.set(points.slice(point * 3, point * 3 + 3), i * 3),
  );
  for (let i = 0; i < position.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = position.subarray(i, i + 9);
    const [ux, uy, uz] = [bx - ax, by - ay, bz - az];
    const [vx, vy, vz] = [cx - ax, cy - ay, cz - az];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const length = Math.hypot(...n) || 1;
    for (let k = 0; k < 9; k++) normal[i + k] = n[k % 3] / length;
  }
  return new Geometry(gl, {
    position: { size: 3, data: position },
    normal: { size: 3, data: normal },
  });
};

export const initHelix = async (
  canvas: HTMLCanvasElement,
  onFrame: () => void,
) => {
  const font = getComputedStyle(document.body).fontFamily;
  // Solo la primera familia: la de respaldo falla si el equipo no tiene Arial.
  await document.fonts.load(`400 90px ${font.split(",")[0]}`).catch(() => []);
  const images = await Promise.all(
    articles.map((article, index) => loadPlate(article, index, font)),
  );

  const pixelRatio = Math.min(devicePixelRatio, 2);
  const renderer = new Renderer({
    canvas,
    dpr: pixelRatio,
    antialias: true,
    autoClear: false,
  });
  const { gl } = renderer;
  if (!renderer.isWebgl2) throw new Error("Hace falta WebGL 2");
  const background = rgb(palette.background);

  // Títulos copiados al lienzo para que el vidrio los refracte.
  const titleScene = new Transform();
  const titleCamera = new Camera(gl);
  const titlePlane = new Plane(gl);
  const titles = [
    ...document.querySelectorAll<HTMLElement>("[data-glass]"),
  ].map((element) => {
    const texture = new Texture(gl, {
      generateMipmaps: false,
      premultiplyAlpha: true,
    });
    const program = new Program(gl, {
      vertex: titleVertex,
      fragment: titleFragment,
      uniforms: { map: { value: texture } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const mesh = new Mesh(gl, { geometry: titlePlane, program });
    mesh.setParent(titleScene);
    return { element, mesh, texture, x: 0, y: 0, width: 0, height: 0, pad: 0 };
  });

  const drawTitles = () => {
    for (const title of titles) {
      const box = title.element.getBoundingClientRect();
      const style = getComputedStyle(title.element);
      const size = parseFloat(style.fontSize);
      const pad = size * 0.25;
      const density = Math.min(
        Math.max(1.5, pixelRatio),
        4000 / (box.width + pad * 2),
      );
      const surface = document.createElement("canvas");
      surface.width = (box.width + pad * 2) * density;
      surface.height = (box.height + pad * 2) * density;
      const context = surface.getContext("2d")!;
      context.scale(density, density);
      context.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
      context.letterSpacing = style.letterSpacing;
      context.fillStyle = palette.ink;
      const metrics = context.measureText("x");
      const baseline =
        (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
      context.fillText(
        title.element.textContent ?? "",
        pad,
        pad + box.height / 2 + baseline,
      );

      title.texture.image = surface;
      title.texture.needsUpdate = true;
      Object.assign(title, {
        x: box.left,
        y: box.top + scrollY,
        width: box.width,
        height: box.height,
        pad,
      });
    }
  };

  const plateScene = new Transform();
  const plateGeometry = new Plane(gl, {
    height: 0.625,
    widthSegments: 44,
    heightSegments: 14,
  });
  const shared = {
    glassDepth: { value: 0 },
    side: { value: 0 },
    speed: { value: 0 },
    time: { value: 0 },
    backColor: { value: rgb(palette.plateBack) },
    fogColor: { value: rgb(palette.background) },
  };
  const plates = images.map((image) => {
    const texture = new Texture(gl, {
      image,
      anisotropy: 8,
      minFilter: gl.LINEAR_MIPMAP_LINEAR,
    });
    const uniforms = {
      ...shared,
      map: { value: texture },
      aspect: { value: image.width / image.height },
      bend: { value: 0 },
      width: { value: 100 },
      opacity: { value: 1 },
      fog: { value: 0 },
    };
    const mesh = new Mesh(gl, {
      geometry: plateGeometry,
      program: new Program(gl, {
        vertex: plateVertex,
        fragment: plateFragment,
        uniforms,
        transparent: true,
        cullFace: false,
        // Se dibujan de atrás hacia adelante: así las vecinas no se atraviesan.
        depthWrite: false,
      }),
    });
    mesh.setParent(plateScene);
    return { mesh, uniforms };
  });

  const camera = new Camera(gl, { fov: FIELD_OF_VIEW, near: 10, far: 4000 });
  camera.position.z = CAMERA_DISTANCE;
  const behind = new RenderTarget(gl);
  const backfaces = new RenderTarget(gl, {
    type: WebGL2RenderingContext.HALF_FLOAT,
    internalFormat: WebGL2RenderingContext.RGBA16F,
  });
  const backfaceProgram = new Program(gl, {
    vertex: glassVertex,
    fragment: backfaceFragment,
    cullFace: gl.FRONT,
  });
  const resolution = { value: [1, 1] };
  const glassProgram = new Program(gl, {
    vertex: glassVertex,
    fragment: glassFragment,
    uniforms: {
      scene: { value: behind.texture },
      backfaces: { value: backfaces.texture },
      resolution,
      tintA: { value: rgb(palette.glass[0]) },
      tintB: { value: rgb(palette.glass[1]) },
      skyA: { value: rgb(palette.reflection[0]) },
      skyB: { value: rgb(palette.reflection[1]) },
    },
  });
  const glass = new Mesh(gl, {
    geometry: createGlassGeometry(gl),
    program: glassProgram,
  });

  const viewHeight =
    2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * CAMERA_DISTANCE;
  let width = 0;
  // En el celular, `innerHeight` cambia cuando se esconde la barra del
  // navegador. La escena usa el alto mínimo (svh), igual que las secciones,
  // y el lienzo el máximo (lvh): así el modelo no salta.
  let height = 0;
  let canvasHeight = 0;
  let mainHeight = 0;
  const main = document.querySelector<HTMLElement>("main")!;
  const measure = (value: string) => {
    const probe = document.createElement("div");
    probe.style.cssText = `position:fixed;visibility:hidden;height:${value}`;
    document.body.append(probe);
    const size = probe.offsetHeight;
    probe.remove();
    return size || innerHeight;
  };
  const resize = () => {
    const small = measure("100svh");
    const large = measure("100lvh");
    if (
      innerWidth === width &&
      small === height &&
      large === canvasHeight &&
      main.offsetHeight === mainHeight
    )
      return;
    width = innerWidth;
    height = small;
    canvasHeight = large;
    mainHeight = main.offsetHeight;
    renderer.setSize(width, canvasHeight);
    const density = Math.min(pixelRatio, 1.5);
    behind.setSize(
      Math.floor(width * density),
      Math.floor(canvasHeight * density),
    );
    backfaces.setSize(
      Math.floor((width * pixelRatio) / 2),
      Math.floor((canvasHeight * pixelRatio) / 2),
    );
    resolution.value = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    titleCamera.orthographic({
      left: 0,
      right: width,
      top: 0,
      bottom: -canvasHeight,
      near: -10,
      far: 10,
    });
    camera.perspective({ aspect: width / height });
    // La escena ocupa los primeros `height` píxeles del lienzo.
    const ratio = height / canvasHeight;
    camera.projectionMatrix[5] *= ratio;
    camera.projectionMatrix[9] -= 1 - ratio;
    drawTitles();
  };
  resize();
  document.documentElement.classList.add("has-glass");

  let resizeTimer = 0;
  const queueResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  };
  addEventListener("resize", queueResize);
  new ResizeObserver(queueResize).observe(main);

  const pointer = { x: 0, y: 0 };
  if (canMove) {
    addEventListener(
      "pointermove",
      (event) => {
        pointer.x = (event.clientX / innerWidth) * 2 - 1;
        pointer.y = (event.clientY / innerHeight) * 2 - 1;
      },
      { passive: true },
    );
  }

  const lead = document.querySelector<HTMLElement>(".hero-lead")!;
  const contact = document.querySelector<HTMLElement>(".contact")!;
  const start = performance.now();
  const tilt = { x: 0, y: 0 };
  let last = 0;
  let scroll = scrollY;
  let focus = position();
  let velocity = 0;
  let spin = 0;
  let leadOpacity = 1;
  let running = true;

  const draw = (scene: Transform, view: Camera, target: RenderTarget | null) =>
    renderer.render({
      scene,
      camera: view,
      target: target ?? undefined,
      frustumCull: false,
    });

  const clearDepth = () => {
    renderer.setDepthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
  };

  const clear = (target: RenderTarget | null, color: number[], alpha = 1) => {
    renderer.bindFramebuffer(target ?? undefined);
    gl.clearColor(color[0], color[1], color[2], alpha);
    renderer.setDepthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  };

  const drawBehind = (target: RenderTarget | null) => {
    clear(target, background);
    draw(titleScene, titleCamera, target);
    draw(plateScene, camera, target);
  };

  const render = (now: number) => {
    if (!running) return;
    const time = (now - start) / 1000;
    const delta = Math.min(0.1, Math.max(0, time - last));
    last = time;
    // Acercamiento suave, igual a cualquier tasa de refresco.
    const ease = (rate: number) => (canMove ? 1 - Math.exp(-delta * rate) : 1);

    onFrame();
    const previous = focus;
    focus += (position() - focus) * ease(6.2);
    const target = ((focus - previous) / Math.max(delta, 0.004)) * 0.04;
    velocity += (target - velocity) * ease(7.5);
    scroll += (scrollY - scroll) * ease(7.5);
    tilt.x += (pointer.x - tilt.x) * ease(3.8);
    tilt.y += (pointer.y - tilt.y) * ease(3.8);
    if (canMove) spin += delta * 0.16;

    const worksTop = section.offsetTop;
    const worksEnd = worksTop + travel();
    const atContact = scrollY > (worksEnd + contact.offsetTop) / 2;
    const progress = atContact
      ? 0
      : smooth(clamp((scroll - height * 0.06) / (worksTop - height * 0.02)));
    const intro = canMove ? 1 - Math.pow(1 - clamp(time / 2.2), 4) : 1;
    const offset =
      ((atContact
        ? -contact.getBoundingClientRect().top
        : Math.max(0, scrollY - worksEnd)) /
        height) *
      viewHeight;
    const visible = Math.abs(offset) < viewHeight * 1.35;

    const opacity = 1 - clamp(scrollY / (height * 0.4) - 0.12);
    if (opacity !== leadOpacity) {
      leadOpacity = opacity;
      lead.style.opacity = String(opacity);
      lead.style.visibility = opacity ? "" : "hidden";
    }

    requestAnimationFrame(render);
    if (!visible) {
      clear(null, background);
      return;
    }

    for (const title of titles) {
      const top = title.y - scrollY;
      title.mesh.visible = top < canvasHeight + 80 && top + title.height > -80;
      title.mesh.scale.set(
        title.width + title.pad * 2,
        title.height + title.pad * 2,
        1,
      );
      title.mesh.position.set(
        title.x + title.width / 2,
        -(top + title.height / 2),
        0,
      );
    }

    const view: View = {
      focus,
      spin: spin + (1 - intro) * 2.6,
      width: (viewHeight * width) / height,
      height: viewHeight,
      mobile: width <= MOBILE,
      contact: atContact,
    };
    shared.speed.value = canMove ? clamp(velocity * 1.6, -0.4, 0.4) : 0;
    shared.time.value = canMove ? time : 0;

    plates.forEach(({ mesh, uniforms }, index) => {
      const from = spiral(index, view);
      const to = closeUp(index, view);
      // Cada placa arranca en un momento distinto.
      const t = smooth(clamp(progress * 1.45 - 0.45 * ((index * 0.37) % 1)));
      const at = (key: keyof Placement) => mix(from[key], to[key], t);
      const size = at("size");
      mesh.position.set(at("x"), at("y") + offset, at("z"));
      mesh.rotation.y = at("turn");
      mesh.scale.set(size * (progress > 0 ? 1 : 0.6 + 0.4 * intro));
      uniforms.width.value = size;
      uniforms.bend.value = at("bend");
      uniforms.opacity.value = at("opacity");
      uniforms.fog.value = at("fog");
      mesh.visible = uniforms.opacity.value > 0.01;
    });

    const place = glassPlacement(view, progress);
    glass.position.set(place.x, place.y + offset, 0);
    glass.scale.set(place.scale * (0.5 + 0.5 * intro));
    glass.rotation.y = place.turn;
    if (canMove) {
      glass.rotation.x = tilt.y * 0.14 + Math.sin(time / 2.6) * 0.05;
      glass.rotation.y +=
        tilt.x * 0.3 +
        (1 - intro) * 3.2 +
        Math.sin(time / 3.2) * 0.12 +
        velocity * 0.8;
      glass.rotation.z = Math.sin(time / 4) * 0.03;
    }

    shared.side.value = 1;
    drawBehind(behind);

    clear(backfaces, [0, 0, 0], 0);
    glass.program = backfaceProgram;
    draw(glass, camera, backfaces);

    drawBehind(null);
    clearDepth();
    glass.program = glassProgram;
    draw(glass, camera, null);
    shared.side.value = -1;
    draw(plateScene, camera, null);
  };
  requestAnimationFrame(render);

  /** Detiene la animación y devuelve los títulos al HTML. */
  return () => {
    running = false;
    document.documentElement.classList.remove("has-glass");
    lead.style.opacity = "";
    lead.style.visibility = "";
  };
};
