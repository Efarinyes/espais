<script setup lang="ts">
import Icona from "./Icona.vue";
import { computed } from "vue";
import { RouterLink, useRoute } from "vue-router";

import { tp, t } from "../i18n";
import { useAvisosStore } from "../stores/avisos";
import { useSessioStore } from "../stores/sessio";

const sessio = useSessioStore();
const avisos = useAvisosStore();
const route = useRoute();

const visible = computed(
  () => sessio.role === "coordinator" && avisos.noLlegits > 0 && route.name !== "avisos",
);
const text = computed(() => tp("avisos.pendents", avisos.noLlegits));
</script>

<template>
  <RouterLink
    v-if="visible"
    class="alert alert-warning mb-6 flex min-h-11 items-center justify-between gap-3 no-underline"
    to="/avisos"
    role="status"
    data-avisos-pendents
  >
    <span class="font-medium">{{ text }}</span>
    <span class="btn btn-sm shrink-0"><Icona nom="campana" /> {{ t("avisos.obreAvisos") }}</span>
  </RouterLink>
</template>
