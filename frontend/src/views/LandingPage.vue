<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";

import AvisCookies from "../components/AvisCookies.vue";
import { useHeroFons } from "../composables/useHeroFons";
import { t } from "../i18n";

const { heros, index, pausat, reduccio, togglePausa } = useHeroFons();

const rols = computed(() => [
  {
    titol: t("landing.rolResponsable.titol"),
    text: t("landing.rolResponsable.text"),
  },
  {
    titol: t("landing.rolCoordinador.titol"),
    text: t("landing.rolCoordinador.text"),
  },
]);

const tambe = computed(() => [
  "landing.tambe.idioma",
  "landing.tambe.gratuit",
  "landing.tambe.public",
  "landing.tambe.previstes",
] as const);

const passes = computed(() => [
  {
    titol: t("landing.pas1.titol"),
    text: t("landing.pas1.text"),
    imatge: "/landing/espais.png",
    alt: t("landing.pas1.alt"),
    pendent: false,
  },
  {
    titol: t("landing.pas2.titol"),
    text: t("landing.pas2.text"),
    imatge: "/landing/calendari.png",
    alt: t("landing.pas2.alt"),
    pendent: false,
  },
  {
    titol: t("landing.pas3.titol"),
    text: t("landing.pas3.text"),
    imatge: "/landing/avisos.png",
    alt: t("landing.pas3.alt"),
    pendent: false,
  },
  {
    titol: t("landing.pas4.titol"),
    text: t("landing.pas4.text"),
    imatge: "/landing/analisi.png",
    alt: t("landing.pas4.alt"),
  },
]);
</script>

<template>
  <main class="w-full overflow-x-hidden">
    <section
      class="landing-hero relative flex overflow-hidden md:min-h-[85vh] md:items-center"
      aria-labelledby="hero-titol"
    >
      <div class="absolute inset-0" aria-hidden="true">
        <img
          v-for="(foto, i) in heros"
          :key="foto.clau"
          class="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[1200ms] ease-in-out motion-reduce:transition-none"
          :class="i === index ? 'opacity-100' : 'opacity-0'"
          :src="foto.src"
          alt=""
          :width="foto.width"
          :height="foto.height"
        />
      </div>
      <div class="absolute inset-0 bg-[#202A2E]/75" aria-hidden="true"></div>
      <div class="relative z-10 mx-auto flex w-full max-w-5xl flex-col px-4 py-16 md:py-24">
        <h1 id="hero-titol" class="text-3xl font-semibold leading-tight text-white md:text-6xl">
          {{ t("landing.heroTitol") }}
        </h1>
        <p class="mt-6 max-w-3xl text-lg leading-snug text-white md:text-2xl">
          {{ t("landing.heroText") }}
        </p>
        <div class="mt-8 flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap">
          <RouterLink
            to="/registre"
            class="btn min-h-11 w-full border-0 bg-white text-[#202A2E] hover:bg-white/90 sm:w-auto"
          >
            {{ t("comu.registra") }}
          </RouterLink>
          <RouterLink
            to="/iniciar-sessio"
            class="btn btn-ghost min-h-11 w-full text-white hover:bg-white/10 sm:w-auto"
          >
            {{ t("comu.inicia") }}
          </RouterLink>
        </div>
        <button
          v-if="!reduccio"
          class="btn btn-ghost z-10 mt-4 min-h-11 self-start text-white"
          type="button"
          @click="togglePausa"
        >
          {{ pausat ? t("landing.reprenFons") : t("landing.aturaFons") }}
        </button>
      </div>
    </section>

    <section class="mx-auto w-full max-w-5xl px-4 py-16" aria-labelledby="rols-titol">
      <h2 id="rols-titol" class="text-3xl font-semibold md:text-4xl">{{ t("landing.rolsTitol") }}</h2>
      <p class="mt-3 max-w-2xl text-lg text-base-content/80">
        {{ t("landing.rolsText") }}
      </p>
      <div class="mt-10 grid gap-6 md:grid-cols-2">
        <article
          v-for="rol in rols"
          :key="rol.titol"
          class="rounded-box border border-base-300 bg-base-100 p-6 shadow-sm"
        >
          <h3 class="text-2xl font-semibold">{{ rol.titol }}</h3>
          <p class="mt-3 text-lg text-base-content/80">{{ rol.text }}</p>
        </article>
      </div>
    </section>

    <section class="mx-auto w-full max-w-5xl px-4 py-16" aria-labelledby="com-funciona">
      <h2 id="com-funciona" class="text-3xl font-semibold md:text-4xl">{{ t("landing.comFunciona") }}</h2>
      <p class="mt-3 max-w-2xl text-lg text-base-content/80">
        {{ t("landing.comFuncionaText") }}
      </p>
      <ul class="mt-10 space-y-14">
        <li
          v-for="(pas, i) in passes"
          :key="pas.titol"
          class="grid items-center gap-6 md:grid-cols-2 md:gap-10"
        >
          <div :class="i % 2 === 1 ? 'md:order-2' : ''">
            <h3 class="text-2xl font-semibold">{{ pas.titol }}</h3>
            <p class="mt-2 text-lg text-base-content/80">{{ pas.text }}</p>
          </div>
          <figure :class="i % 2 === 1 ? 'md:order-1' : ''">
            <img
              v-if="pas.imatge"
              class="w-full rounded-box border border-base-300 bg-base-100 object-contain shadow-sm"
              :src="pas.imatge"
              :alt="pas.alt"
              width="960"
              height="640"
              loading="lazy"
            />
          </figure>
        </li>
      </ul>
    </section>

    <section class="mx-auto w-full max-w-5xl px-4 py-16" aria-labelledby="tambe-titol">
      <h2 id="tambe-titol" class="text-3xl font-semibold md:text-4xl">{{ t("landing.tambeTitol") }}</h2>
      <ul class="mt-6 space-y-3 text-lg text-base-content/80">
        <li v-for="clau in tambe" :key="clau">{{ t(clau) }}</li>
      </ul>
    </section>

    <section class="bg-base-100 py-16" aria-labelledby="tanca-titol">
      <div class="mx-auto w-full max-w-5xl px-4 text-center">
        <h2 id="tanca-titol" class="text-3xl font-semibold md:text-4xl">{{ t("landing.tancaTitol") }}</h2>
        <p class="mx-auto mt-4 max-w-2xl text-lg text-base-content/80">
          {{ t("landing.tancaText") }}
        </p>
        <RouterLink to="/registre" class="btn btn-primary mt-8 min-h-11">
          {{ t("comu.registra") }}
        </RouterLink>
      </div>
    </section>
  </main>
  <AvisCookies />
</template>