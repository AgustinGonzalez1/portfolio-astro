import prodont from "../assets/work/prodont.jpg";
import sembrando from "../assets/work/sembrando.jpg";
import corona from "../assets/work/corona.jpg";
import muebles from "../assets/work/muebles.jpg";
import sportify from "../assets/work/sportify.jpg";
import taskmaster from "../assets/work/taskmaster.jpg";
import type { Project } from "../types/projects";

export const projects: Project[] = [
  {
    title: "Prodont",
    description:
      "Landing page para un consultorio odontológico, en conjunto con una diseñadora UX/UI.",
    link: "https://prodont.com.ar",
    year: 2026,
    stack: "Astro",
    image: prodont,
  },
  {
    title: "Sembrando No Me Olvides",
    description:
      "Landing page para una asociación sin fines de lucro, en conjunto con una diseñadora UX/UI.",
    link: "https://sembrandonomeolvides.com.ar",
    year: 2024,
    stack: "Next.js",
    image: sembrando,
  },
  {
    title: "Corona",
    description:
      "eCommerce elegido entre los diez mejores proyectos de CoderHouse.",
    link: "https://corona-ecommerce.vercel.app/",
    year: 2024,
    stack: "Next.js y Firebase",
    image: corona,
  },
  {
    title: "Muebles a medida",
    description:
      "Proyecto top 10 de CoderHouse, en equipo con tres diseñadoras y una product manager, con Scrum.",
    link: "https://muebles-a-medida.netlify.app/",
    year: 2023,
    stack: "React",
    image: muebles,
  },
  {
    title: "Sportify",
    description:
      "eCommerce con carrito, proceso de compra y stock actualizado en tiempo real.",
    link: "https://sportify-tienda.netlify.app/",
    year: 2023,
    stack: "React y Firebase",
    image: sportify,
  },
  {
    title: "TaskMaster",
    description:
      "Aplicación full stack con autenticación por tokens, rutas protegidas y manejo de errores.",
    link: "https://taskmasterhub.vercel.app/",
    year: 2023,
    stack: "Full stack",
    image: taskmaster,
  },
];
