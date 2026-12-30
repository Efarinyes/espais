<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";

import Icona from "./Icona.vue";
import { resumFinestres } from "../disponibilitat";
import { t } from "../i18n";
import type { EspaiDto } from "../services/espais";

const props = defineProps<{
  espai: EspaiDto;
  potEditar?: boolean;
  accioCalendari?: string;
  calendariGlobal?: boolean;
}>();

const equipament = computed(() => props.espai.equipment?.trim() ?? "");
const horari = computed(() => resumFinestres(props.espai.windows ?? []));
const destiCalendari = computed(() => {
  if (!props.espai.active) {
    return undefined;
  }
  if (props.calendariGlobal) {
    return { name: "calendari" as const };
  }
  return { name: "calendari" as const, query: { espai: props.espai.id } };
});
const etiquetaCalendari = computed(() => {
  const accio = props.accioCalendari ?? t("espais.accioReservar");
  return t("espais.targeta.etiquetaCalendari", { accio, espai: props.espai.name });
});
</script>

<template>
  <li class="espai-targeta card h-full">
    <component
      :is="destiCalendari ? RouterLink : 'div'"
      class="espai-targeta__cos card-body grow text-inherit no-underline"
      :class="destiCalendari ? 'cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2' : ''"
      v-bind="destiCalendari ? { to: destiCalendari } : {}"
      :aria-label="destiCalendari ? etiquetaCalendari : undefined"
    >
      <h3 class="espai-targeta__titol card-title">{{ props.espai.name }}</h3>
      <p class="espai-targeta__aforament">{{ t("espais.targeta.aforament", { n: props.espai.capacity }) }}</p>
      <p v-if="equipament" class="espai-targeta__detall">{{ t("espais.targeta.equipament", { text: equipament }) }}</p>
      <p v-else class="espai-targeta__detall">{{ t("espais.targeta.senseEquipament") }}</p>
      <p class="espai-targeta__disponibilitat">{{ t("espais.targeta.disponibilitat", { horari }) }}</p>
      <p v-if="!props.espai.active"><span class="badge badge-ghost">{{ t("espais.targeta.inactiu") }}</span></p>
      <span v-if="destiCalendari" class="espai-targeta__calendari btn min-h-11 pointer-events-none">
        {{ accioCalendari ?? t("espais.accioReservar") }}
        <Icona nom="endavant" />
      </span>
    </component>
    <div v-if="props.potEditar" class="espai-targeta__accions card-actions flex-wrap">
      <RouterLink class="btn btn-ghost min-h-11" :to="{ name: 'analisi', hash: `#espai-${props.espai.id}` }">
        <Icona nom="estadistiques" />{{ t("menu.estadistiques") }}
      </RouterLink>
      <RouterLink class="btn btn-ghost min-h-11" :to="{ name: 'espai-editar', params: { id: props.espai.id } }">
        <Icona nom="edita" />{{ t("espais.targeta.edita") }}
      </RouterLink>
    </div>
  </li>
</template>

<style scoped>
.espai-targeta {
  min-width: 0;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--color-base-content) 13%, transparent);
  border-radius: 12px;
  background: var(--color-raised);
  box-shadow: 0 3px 14px color-mix(in srgb, var(--color-base-content) 3%, transparent);
  transition: box-shadow 150ms ease, border-color 150ms ease;
}

.espai-targeta:hover {
  border-color: color-mix(in srgb, var(--color-primary) 36%, var(--color-raised));
  box-shadow: 0 5px 22px color-mix(in srgb, var(--color-base-content) 4%, transparent);
}

.espai-targeta__cos {
  min-width: 0;
  gap: 9px;
  padding: 22px;
  border-radius: 0;
  overflow-wrap: anywhere;
}

.espai-targeta__cos:focus-visible {
  outline: 2px solid var(--color-heading);
  outline-offset: -3px;
}

.espai-targeta__titol {
  display: flex;
  align-items: center;
  gap: 15px;
  padding-top: 1px;
  margin-bottom: 5px;
  color: var(--color-base-content);
  font-size: 19px;
  font-weight: 600;
  line-height: 1.45;
  letter-spacing: -0.35px;
}

.espai-targeta__titol::before {
  content: "";
  width: 24px;
  height: 26px;
  flex-shrink: 0;
  margin-block: 7px;
  border: 1.6px solid var(--color-primary);
  border-radius: 5px;
  box-shadow: 7px -6px 0 -2px var(--color-raised), 7px -6px 0 -1px var(--color-secondary);
}

.espai-targeta__aforament,
.espai-targeta__detall,
.espai-targeta__disponibilitat {
  flex-grow: 0;
  font-size: 13px;
  line-height: 1.8;
  color: var(--color-muted);
}

.espai-targeta__aforament {
  color: var(--color-base-content);
  font-weight: 500;
}

.espai-targeta__disponibilitat {
  padding-top: 13px;
  margin-top: 7px;
  border-top: 1px solid color-mix(in srgb, var(--color-base-content) 8%, transparent);
}

.espai-targeta__calendari {
  width: 100%;
  min-height: 44px;
  height: auto;
  justify-content: space-between;
  align-self: stretch;
  padding: 10px 14px;
  margin-top: auto;
  border-color: transparent;
  border-radius: 9px;
  background: color-mix(in srgb, var(--color-primary) 8%, var(--color-raised));
  color: var(--color-heading);
  box-shadow: none;
  font-size: 12px;
  font-weight: 600;
}

.espai-targeta__disponibilitat + .espai-targeta__calendari {
  margin-top: 19px;
}

.espai-targeta__accions {
  justify-content: flex-start;
  gap: 10px;
  padding: 7px 14px;
  border-top: 1px solid color-mix(in srgb, var(--color-base-content) 8%, transparent);
}

.espai-targeta__accions .btn {
  min-height: 44px;
  height: auto;
  padding: 7px 10px;
  color: var(--color-muted);
  font-size: 11px;
  font-weight: 600;
}

@media (min-width: 601px) {
  .espai-targeta__cos {
    padding: 24px 24px 20px;
  }

  .espai-targeta__titol {
    font-size: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .espai-targeta {
    transition: none;
  }
}
</style>
