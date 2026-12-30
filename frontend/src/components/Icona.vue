<script setup lang="ts">
export type NomIcona =
  | "mes" | "calendari" | "graella" | "llista" | "edita" | "estadistiques"
  | "desa" | "cancela" | "tanca" | "enrere" | "endavant" | "entra" | "surt"
  | "usuari" | "convida" | "correu" | "campana" | "marca" | "descarrega"
  | "sol" | "lluna" | "ajuda" | "colors" | "idioma" | "espais" | "rellotge"
  | "comprova" | "actualitza" | "clau" | "ull" | "copia" | "pausa" | "repren";

defineProps<{ nom: NomIcona }>();

const traços: Record<NomIcona, string> = {
  mes: "M12 5v14M5 12h14",
  calendari: "M8 3v4m8-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z",
  graella: "M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z",
  llista: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  edita: "m15 5 4 4M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15Z",
  estadistiques: "M4 4v16h16M8 16v-5m5 5V7m5 9v-7",
  desa: "M4 4h13l3 3v13H4ZM8 4v6h8V4M8 20v-6h8v6",
  cancela: "M8 8l8 8M16 8l-8 8M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  tanca: "m6 6 12 12M18 6 6 18",
  enrere: "m14 5-7 7 7 7",
  endavant: "m10 5 7 7-7 7",
  entra: "M14 4h6v16h-6M3 12h12m-5-5 5 5-5 5",
  surt: "M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5",
  usuari: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2",
  convida: "M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 21v-2a6 6 0 0 1 12 0v2m4-13v8m-4-4h8",
  correu: "M3 5h18v14H3Zm0 1 9 7 9-7",
  campana: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4",
  marca: "m5 12 4 4L19 6",
  descarrega: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  sol: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  lluna: "M20 14A8 8 0 0 1 10 4 9 9 0 1 0 20 14Z",
  ajuda: "M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  colors: "M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-4 2 2 0 0 1 1-4h3a3 3 0 0 0 3-3 9 9 0 0 0-9-7ZM7 9h.01M11 6h.01M16 7h.01M6 14h.01",
  idioma: "M3 5h12M9 3v2m4 0c-1 6-5 9-9 11m1-8c1 3 4 6 7 8m1 5 5-12 5 12m-8-4h6",
  espais: "M4 21V3h12v18M2 21h20M8 7h4m-4 4h4m-4 4h4m4-7h4v13",
  rellotge: "M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  comprova: "m8 12 3 3 5-6M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  actualitza: "M20 7v5h-5M4 17v-5h5m-4-4a8 8 0 0 1 13-3l2 2M4 17l2 2a8 8 0 0 0 13-3",
  clau: "M14 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0Zm-1 4 8 8m-4-4 2-2m-5-1 2-2",
  ull: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  copia: "M9 9h12v12H9ZM5 15H3V3h12v2",
  pausa: "M8 5v14M16 5v14",
  repren: "m7 4 14 8-14 8Z",
};
</script>

<template>
  <svg
    class="icona flex-none"
    xmlns="http://www.w3.org/2000/svg"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
    style="flex: none"
  >
    <path :d="traços[nom]" />
  </svg>
</template>
