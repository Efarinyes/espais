<script setup lang="ts">
import { useAparencaStore } from "../stores/aparenca";
import { t } from "../i18n";

const aparenca = useAparencaStore();
</script>

<template>
  <div class="join" role="group" :aria-label="t('comu.mode.aria')">
    <button
      id="mode-clar"
      class="btn btn-ghost join-item min-h-11"
      type="button"
      :class="{ 'btn-active': aparenca.mode === 'clar' }"
      :aria-pressed="aparenca.mode === 'clar'"
      @click="aparenca.setMode('clar')"
    >
      {{ t("comu.mode.clar") }}
    </button>
    <button
      id="mode-fosc"
      class="btn btn-ghost join-item min-h-11"
      type="button"
      :class="{ 'btn-active': aparenca.mode === 'fosc' }"
      :aria-pressed="aparenca.mode === 'fosc'"
      @click="aparenca.setMode('fosc')"
    >
      {{ t("comu.mode.fosc") }}
    </button>
  </div>
</template>
