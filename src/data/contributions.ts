import puntosDeVenta from "../assets/work/puntos-de-venta.jpg";
import reporteEstudios from "../assets/work/reporte-estudios.jpg";
import sanity from "../assets/work/sanity.jpg";
import type { Contribution } from "../types/contributions";

export const contributions: Contribution[] = [
  {
    title: "Vista de reporte de estudios",
    description:
      "Plantillas, editor Tiptap y campos dinámicos, organizada en módulos reutilizables.",
    link: "https://www.linkedin.com/posts/ricardoagustingonzalez_%C3%BAltimo-vistazo-antes-de-la-nueva-interfaz-activity-7378858507015639040-OyzA?utm_source=share&utm_medium=member_desktop&rcm=ACoAAD8QU50BytWNd4NLrZko8r75tzZatItiRF0",
    stack: "Vue",
    image: reporteEstudios,
  },
  {
    title: "Puntos de venta para By Derm",
    description:
      "Mapa dinámico con agrupación de puntos de venta y búsqueda de farmacias adheridas cercanas.",
    link: "https://www.linkedin.com/posts/ricardoagustingonzalez_el-mes-pasado-me-encontr%C3%A9-con-un-desaf%C3%ADo-activity-7244147670066282496-H4CY?utm_source=share&utm_medium=member_desktop&rcm=ACoAAD8QU50BytWNd4NLrZko8r75tzZatItiRF0",
    stack: "PERN",
    image: puntosDeVenta,
  },
  {
    title: "Ventas, compras y stock",
    description:
      "Tres herramientas para agilizar el movimiento y la creación de facturas en un ERP.",
    link: "https://www.linkedin.com/posts/ricardoagustingonzalez_tool-activity-7505982368319594498-dnoR?utm_source=share&utm_medium=member_desktop&rcm=ACoAAD8QU50BytWNd4NLrZko8r75tzZatItiRF0",
    stack: "Vue.js y Python",
  },
  {
    title: "Integración de Sanity",
    description:
      "CMS para que Grupo Gampi administre autores y noticias, vinculado a un frontend en Astro.",
    link: "https://www.linkedin.com/posts/ricardoagustingonzalez_este-mes-en-grupo-gampi-aprend%C3%AD-a-usar-activity-7366560279058407424-CzxX?utm_source=share&utm_medium=member_desktop&rcm=ACoAAD8QU50BytWNd4NLrZko8r75tzZatItiRF0",
    stack: "Astro y Sanity",
    image: sanity,
  },
  {
    title: "Bot de LinkedIn a WhatsApp",
    description:
      "Hace scraping de LinkedIn para buscar publicaciones de interés y las envía con Evolution API.",
    link: "https://www.linkedin.com/posts/ricardoagustingonzalez_sigo-mejorando-a%C3%BAn-m%C3%A1s-mi-botautomatizaci%C3%B3n-activity-7470157652858339328-FlXX?utm_source=social_share_send&utm_medium=member_desktop_web&rcm=ACoAAD8QU50BytWNd4NLrZko8r75tzZatItiRF0",
    stack: "Puppeteer, Evolution API y Docker",
  },
  {
    title: "Formularios dinámicos",
    description:
      "Función reutilizable para crear y editar entidades a partir de Doctypes.",
    link: "https://www.linkedin.com/posts/ricardoagustingonzalez_frappe-vue-erpnext-activity-7286115491251638272-3H5r?utm_source=share&utm_medium=member_desktop&rcm=ACoAAD8QU50BytWNd4NLrZko8r75tzZatItiRF0",
    stack: "Frappe y Vue",
  },
  {
    title: "Profesor en Play Code",
    description:
      "Programación y desarrollo de videojuegos, acompañando el aprendizaje de los alumnos.",
    link: "https://www.linkedin.com/posts/ricardoagustingonzalez_programaciaejn-desarrolloweb-desarrollodevideojuegos-activity-7316153534901633025-N9K_?utm_source=share&utm_medium=member_desktop&rcm=ACoAAD8QU50BytWNd4NLrZko8r75tzZatItiRF0",
    stack: "Docencia",
  },
];
