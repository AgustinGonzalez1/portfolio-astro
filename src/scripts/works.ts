/** Sección de trabajos: el scroll decide qué trabajo se ve. */

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

export const canMove = !matchMedia("(prefers-reduced-motion: reduce)").matches;

const query = <T extends HTMLElement>(selector: string) => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Falta ${selector}`);
  return element;
};

export const section = query(".works");
const pin = query(".works-pin");
export const articles = [...section.querySelectorAll<HTMLElement>(".work")];
const buttons = [
  ...section.querySelectorAll<HTMLButtonElement>(".works-index button"),
];
const navLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>(".site-nav nav a"),
];

const last = articles.length - 1;
let current = 0;

/** Distancia que se recorre mientras la sección queda fija. */
export const travel = () => section.offsetHeight - pin.offsetHeight;
/** Pausa antes del primer trabajo y después del último. */
const margin = () => pin.offsetHeight * 0.1;

/** Posición continua: 0 es el primer trabajo y 1,5 está entre el 2.º y el 3.º. */
export const position = () =>
  clamp((scrollY - section.offsetTop - margin()) / (travel() - margin() * 2)) *
  last;

const goTo = (index: number) =>
  scrollTo({
    top:
      section.offsetTop +
      margin() +
      (travel() - margin() * 2) * (clamp(index, 0, last) / last),
    behavior: canMove ? "smooth" : "instant",
  });

/** Sincroniza el texto, los botones y el menú con el scroll. */
export const update = () => {
  const index = Math.round(position());
  if (index !== current) {
    articles[current].classList.remove("is-active");
    articles[index].classList.add("is-active");
    buttons[current].removeAttribute("aria-current");
    buttons[index].setAttribute("aria-current", "true");
    current = index;
  }

  for (const link of navLinks) {
    const box = document.querySelector(link.hash)?.getBoundingClientRect();
    const active =
      box && box.top < innerHeight / 2 && box.bottom > innerHeight / 2;
    if (active) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
};

export const initWorks = () => {
  buttons[0].setAttribute("aria-current", "true");
  buttons.forEach((button, index) =>
    button.addEventListener("click", () => goTo(index)),
  );

  for (const link of document.querySelectorAll('a[href="#proyectos"]')) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      goTo(0);
    });
  }

  addEventListener("keydown", (event) => {
    const offset = scrollY - section.offsetTop;
    const near = innerHeight * 0.3;
    if (offset < -near || offset > travel() + near) return;
    if (event.key === "ArrowRight") goTo(current + 1);
    if (event.key === "ArrowLeft") goTo(current - 1);
  });

  // Arrastre horizontal
  let drag: { x: number; scroll: number; distance: number } | null = null;
  pin.addEventListener("pointerdown", (event) => {
    if ((event.target as Element).closest("a, button")) return;
    drag = { x: event.clientX, scroll: scrollY, distance: 0 };
  });
  addEventListener("pointermove", (event) => {
    if (!drag) return;
    const delta = event.clientX - drag.x;
    drag.distance = Math.max(drag.distance, Math.abs(delta));
    if (drag.distance <= 6) return;
    const step = travel() / last;
    scrollTo({
      top: clamp(
        drag.scroll - (delta / innerWidth) * step * 1.8,
        section.offsetTop,
        section.offsetTop + travel(),
      ),
      behavior: "instant",
    });
  });
  addEventListener("pointercancel", () => (drag = null));
  addEventListener("pointerup", (event) => {
    if (!drag) return;
    const delta = event.clientX - drag.x;
    const moved = drag.distance > 6;
    drag = null;
    if (!moved) return;
    const place = position();
    if (Math.abs(delta) < 50) goTo(Math.round(place));
    else goTo(delta < 0 ? Math.ceil(place - 0.08) : Math.floor(place + 0.08));
  });
};
