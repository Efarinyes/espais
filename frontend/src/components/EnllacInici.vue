<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";

import { t } from "../i18n";
import { destiDespresSessio } from "../navegacio";
import { useSessioStore } from "../stores/sessio";

/**
 * Marca vectorial en un sol enllaç: `/espais` amb sessió i `/` sense.
 * Les imatges són decoratives: el nom accessible el dona `comu.logoInici`.
 */
withDefaults(defineProps<{ peu?: boolean }>(), { peu: false });
const sessio = useSessioStore();
const desti = computed(() => destiDespresSessio(sessio.role));

/**
 * Rutes públiques lligades com a valors per evitar imatges `data:` sota la CSP.
 * La identitat web és independent del favicon i de les icones PWA.
 */
const URL_LOGO = "/marca/espais-logotip.svg";
const URL_LOGO_NEGATIU = "/marca/espais-logotip-blanc.svg";
</script>

<template>
  <RouterLink class="enllac-inici" :class="{ 'enllac-inici--peu': peu }" :to="desti" :aria-label="t('comu.logoInici')">
    <img class="enllac-inici__marca enllac-inici__marca--color" :src="URL_LOGO" alt="" width="166" height="49" />
    <img class="enllac-inici__marca enllac-inici__marca--negativa" :src="URL_LOGO_NEGATIU" alt="" width="166" height="49" />
  </RouterLink>
</template>

<style scoped>
.enllac-inici {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  border-radius: 7px;
}

.enllac-inici__marca {
  display: block;
  width: 166px;
  height: auto;
}

.enllac-inici:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}

.enllac-inici__marca--negativa,
.enllac-inici--peu .enllac-inici__marca--color,
:global([data-theme$="-dark"] .enllac-inici__marca--color) {
  display: none;
}

.enllac-inici--peu .enllac-inici__marca--negativa,
:global([data-theme$="-dark"] .enllac-inici__marca--negativa),
:global([data-theme$="-dark"] .enllac-inici--peu .enllac-inici__marca--color) {
  display: block;
}

:global([data-theme$="-dark"] .enllac-inici--peu .enllac-inici__marca--negativa) {
  display: none;
}

.enllac-inici--peu .enllac-inici__marca {
  width: 138px;
}

@media (max-width: 600px) {
  .enllac-inici__marca {
    width: 132px;
  }
}
</style>
