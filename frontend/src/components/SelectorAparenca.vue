<script setup lang="ts">
import { useAparencaStore } from "../stores/aparenca";
import { t } from "../i18n";
import Icona from "./Icona.vue";

const aparenca = useAparencaStore();
</script>

<template>
  <div class="selector-aparenca" role="group" :aria-label="t('comu.mode.aria')">
    <button
      id="mode-clar"
      class="btn selector-aparenca__boto"
      type="button"
      :class="{ 'btn-active': aparenca.mode === 'clar' }"
      :aria-pressed="aparenca.mode === 'clar'"
      @click="aparenca.setMode('clar')"
    >
      <Icona class="selector-aparenca__icona" nom="sol" />{{ t("comu.mode.clar") }}
    </button>
    <button
      id="mode-fosc"
      class="btn selector-aparenca__boto"
      type="button"
      :class="{ 'btn-active': aparenca.mode === 'fosc' }"
      :aria-pressed="aparenca.mode === 'fosc'"
      @click="aparenca.setMode('fosc')"
    >
      <Icona class="selector-aparenca__icona" nom="lluna" />{{ t("comu.mode.fosc") }}
    </button>
  </div>
</template>

<style scoped>
.selector-aparenca {
  display: inline-flex;
  flex-shrink: 0;
  gap: 2px;
  padding: 3px;
  border: 1px solid color-mix(in srgb, var(--color-base-content) 13%, transparent);
  border-radius: 10px;
  background: var(--color-base-200);
}

.selector-aparenca__boto {
  min-width: 44px;
  min-height: 44px;
  height: 44px;
  padding: 0 15px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  box-shadow: none;
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 600;
}

.selector-aparenca__boto[aria-pressed="true"] {
  background: var(--color-raised);
  color: var(--color-heading);
  box-shadow: 0 1px 5px color-mix(in srgb, var(--color-base-content) 4%, transparent);
}

@media (max-width: 600px) {
  .selector-aparenca__boto {
    padding-inline: 6px;
    font-size: 11px;
  }
}
</style>
