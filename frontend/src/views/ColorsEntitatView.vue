<script setup lang="ts">
import SelectorPaletaEntitat from "../components/SelectorPaletaEntitat.vue";
import { t } from "../i18n";
</script>

<template>
  <main>
    <h1 class="titol-pantalla">{{ t("colors.titol") }}</h1>
    <p class="mt-2 text-base-content/80">
      {{ t("colors.descripcio") }}
    </p>
    <div class="mt-6 max-w-md">
      <SelectorPaletaEntitat />
    </div>
  </main>
</template>
