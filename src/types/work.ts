import type { ImageMetadata } from "astro";

export type WorkItem = {
  title: string;
  description: string;
  link: string;
  stack: string;
  /** Captura para la espiral. Sin imagen, la placa muestra el stack. */
  image?: ImageMetadata;
};
