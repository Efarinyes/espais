<script setup lang="ts">
import { computed } from "vue";

import { t } from "../i18n";

type Fila = { etiqueta: string; valor: string };
type Tecnologia = { id: string; nom: string; files: Fila[]; nota?: string };

function fila(clau: "tecnologia" | "finalitat" | "deQui" | "durada" | "regim", valor: string): Fila {
  const etiquetes = {
    tecnologia: t("cookies.camp.tecnologia"),
    finalitat: t("cookies.camp.finalitat"),
    deQui: t("cookies.camp.deQui"),
    durada: t("cookies.camp.durada"),
    regim: t("cookies.camp.regim"),
  };
  return { etiqueta: etiquetes[clau], valor };
}

const tecnologies = computed<Tecnologia[]>(() => [
  {
    id: "mode",
    nom: "espais.mode",
    files: [
      fila("tecnologia", t("cookies.emmagatzematgeLocal")),
      fila("finalitat", t("cookies.mode.finalitat")),
      fila("deQui", t("cookies.propia")),
      fila("durada", t("cookies.mode.durada")),
      fila("regim", t("cookies.mode.regim")),
    ],
  },
  {
    id: "aparenca",
    nom: "espais.aparenca",
    files: [
      fila("tecnologia", t("cookies.emmagatzematgeLocal")),
      fila("finalitat", t("cookies.aparenca.finalitat")),
      fila("deQui", t("cookies.propia")),
      fila("durada", t("cookies.aparenca.durada")),
      fila("regim", t("cookies.aparenca.regim")),
    ],
  },
  {
    id: "idioma",
    nom: "espais.idioma",
    files: [
      fila("tecnologia", t("cookies.emmagatzematgeLocal")),
      fila("finalitat", t("cookies.idioma.finalitat")),
      fila("deQui", t("cookies.propia")),
      fila("durada", t("cookies.idioma.durada")),
      fila("regim", t("cookies.idioma.regim")),
    ],
  },
  {
    id: "sessio",
    nom: "espais.sessio",
    files: [
      fila("tecnologia", t("cookies.sessio.tecnologia")),
      fila("finalitat", t("cookies.sessio.finalitat")),
      fila("deQui", t("cookies.propia")),
      fila("durada", t("cookies.sessio.durada")),
      fila("regim", t("cookies.sessio.regim")),
    ],
    nota: t("cookies.sessio.nota"),
  },
  {
    id: "cau",
    nom: t("cookies.cau.titol"),
    files: [
      fila("tecnologia", t("cookies.cau.tecnologia")),
      fila("finalitat", t("cookies.cau.finalitat")),
      fila("deQui", t("cookies.propia")),
      fila("durada", t("cookies.cau.durada")),
      fila("regim", t("cookies.cau.regim")),
    ],
  },
  {
    id: "avis",
    nom: "espais.avis-cookies",
    files: [
      fila("tecnologia", t("cookies.avis.tecnologia")),
      fila("finalitat", t("cookies.avis.finalitat")),
      fila("deQui", t("cookies.propia")),
      fila("durada", t("cookies.avis.durada")),
      fila("regim", t("cookies.avis.regim")),
    ],
  },
]);
</script>

<template>
  <main class="mx-auto w-full max-w-3xl px-4 py-8">
    <h1 class="titol-pantalla">{{ t("cookies.titol") }}</h1>
    <p class="mt-2 text-base-content/80">
      <time datetime="2026-11-23">{{ t("cookies.data") }}</time>
    </p>

    <section class="mt-8 space-y-3" aria-labelledby="que-son">
      <h2 id="que-son" class="text-xl font-semibold">{{ t("cookies.queSon.titol") }}</h2>
      <p>{{ t("cookies.queSon.p1") }}</p>
      <p>{{ t("cookies.queSon.p2") }}</p>
    </section>

    <section class="mt-8 space-y-3" aria-labelledby="qui-informa">
      <h2 id="qui-informa" class="text-xl font-semibold">{{ t("cookies.quiInforma.titol") }}</h2>
      <p>{{ t("cookies.quiInforma.text") }}</p>
    </section>

    <section class="mt-8 space-y-6" aria-labelledby="que-fa-servir">
      <h2 id="que-fa-servir" class="text-xl font-semibold">{{ t("cookies.tecnologies.titol") }}</h2>

      <article v-for="tec in tecnologies" :key="tec.id" :aria-labelledby="`tec-${tec.id}`">
        <h3 :id="`tec-${tec.id}`" class="text-lg font-semibold">{{ tec.nom }}</h3>
        <dl class="mt-2 space-y-2">
          <div v-for="item in tec.files" :key="item.etiqueta" class="grid gap-1 sm:grid-cols-[11rem_1fr] sm:gap-3">
            <dt class="font-semibold">{{ item.etiqueta }}</dt>
            <dd>{{ item.valor }}</dd>
          </div>
        </dl>
        <p v-if="tec.nota" class="mt-2">{{ tec.nota }}</p>
      </article>
    </section>

    <section class="mt-8 space-y-3" aria-labelledby="que-no">
      <h2 id="que-no" class="text-xl font-semibold">{{ t("cookies.noFa.titol") }}</h2>
      <p>{{ t("cookies.noFa.text") }}</p>
    </section>

    <section class="mt-8 space-y-3" aria-labelledby="per-que">
      <h2 id="per-que" class="text-xl font-semibold">{{ t("cookies.perque.titol") }}</h2>
      <p>{{ t("cookies.perque.p1") }}</p>
      <p>{{ t("cookies.perque.p2") }}</p>
      <p>{{ t("cookies.perque.p3") }}</p>
    </section>

    <section class="mt-8 space-y-3" aria-labelledby="com-gestionar">
      <h2 id="com-gestionar" class="text-xl font-semibold">{{ t("cookies.gestionar.titol") }}</h2>
      <ul class="list-disc space-y-2 pl-5">
        <li>{{ t("cookies.gestionar.mode") }}</li>
        <li>{{ t("cookies.gestionar.sessio") }}</li>
        <li>{{ t("cookies.gestionar.avis") }}</li>
        <li>{{ t("cookies.gestionar.consentiment") }}</li>
      </ul>
    </section>

    <section class="mt-8 space-y-3" aria-labelledby="normativa">
      <h2 id="normativa" class="text-xl font-semibold">{{ t("cookies.normativa.titol") }}</h2>
      <ul class="list-disc space-y-2 pl-5">
        <li>
          <a class="underline break-all" href="https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758">
            {{ t("cookies.normativa.llei") }}
          </a>
        </li>
        <li>
          <a class="underline break-all" href="https://www.aepd.es/guias/guia-cookies.pdf">
            {{ t("cookies.normativa.guia") }}
          </a>
        </li>
      </ul>
    </section>
  </main>
</template>
