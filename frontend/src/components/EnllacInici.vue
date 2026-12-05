<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";

import { t } from "../i18n";
import { destiDespresSessio } from "../navegacio";
import { useSessioStore } from "../stores/sessio";

/**
 * Logo d’Espais (icona i nom) com a enllaç a la pàgina principal: `/espais` amb sessió i `/` sense.
 * L’aspecte (botó al capçal, text sobre el color del peu) el posa qui l’utilitza amb `class`.
 * La icona és decorativa: el nom de l’enllaç el dona `comu.logoInici`.
 */
const sessio = useSessioStore();
const desti = computed(() => destiDespresSessio(sessio.role));

/**
 * Ruta pública de la icona (la mateixa que el favicon i el PWA). Es lliga com a valor i no com a
 * `src` literal perquè Vite no la converteixi en `data:`: la CSP (ADR 0015) només admet `img-src 'self'`.
 */
const URL_LOGO = "/icon.svg";
</script>

<template>
  <RouterLink :to="desti" :aria-label="t('comu.logoInici')">
    <img class="size-8 shrink-0" :src="URL_LOGO" alt="" width="32" height="32" />
    <span>Espais</span>
  </RouterLink>
</template>
