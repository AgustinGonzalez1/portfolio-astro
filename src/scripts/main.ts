import { initWorks, update } from "./works";

/** Ajusta el tamaño de `[data-fit]` para que ocupe el ancho disponible. */
const fitText = () => {
  for (const element of document.querySelectorAll<HTMLElement>("[data-fit]")) {
    const available = element.parentElement!.clientWidth;
    element.style.fontSize = "100px";
    const size = (100 * available) / element.scrollWidth;
    element.style.fontSize = `${Math.floor(size * 10) / 10 - 0.2}px`;
  }
};

/** Sin WebGL, el sitio muestra las capturas como imágenes comunes. */
const usePlainVersion = (canvas: HTMLCanvasElement) => {
  canvas.remove();
  document.documentElement.classList.add("no-glass");
  const loop = () => {
    update();
    requestAnimationFrame(loop);
  };
  loop();
};

initWorks();
fitText();
document.fonts.ready.then(fitText);

// En el celular, la barra del navegador cambia el alto al hacer scroll:
// el texto solo depende del ancho.
let fittedWidth = innerWidth;
addEventListener("resize", () => {
  if (innerWidth === fittedWidth) return;
  fittedWidth = innerWidth;
  fitText();
});

const canvas = document.querySelector<HTMLCanvasElement>("#glass")!;
import("./helix")
  .then(({ initHelix }) => initHelix(canvas, update))
  .then((stop) =>
    canvas.addEventListener("webglcontextlost", () => {
      stop();
      usePlainVersion(canvas);
    }),
  )
  .catch((error) => {
    console.warn("No se pudo iniciar la escena 3D", error);
    usePlainVersion(canvas);
  });
