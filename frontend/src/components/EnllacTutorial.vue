<script setup lang="ts">
import Icona from "./Icona.vue";
import { t } from "../i18n";

/**
 * Enllaç públic al tutorial de la Beta. És un fitxer estàtic fora del router:
 * cal un `<a>` i no un `RouterLink`. `target="_blank"` deixa l’aplicació oberta
 * a la pantalla actual; `rel` evita que la pestanya nova pugui manipular-la.
 */
</script>

<template>
  <a
    href="/tutorial/"
    target="_blank"
    rel="noopener noreferrer"
    :aria-label="t('comu.tutorialNova')"
  >
    <slot><Icona nom="ajuda" /> {{ t("comu.tutorial") }}</slot>
  </a>
</template>
