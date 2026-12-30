<script setup lang="ts">
import Icona from "./Icona.vue";
import { computed, onMounted, onUnmounted, ref } from "vue";

import { etiquetaDurada } from "../calendari";
import { t } from "../i18n";
import type { ModalCalendari } from "../composables/useCalendariReserves";
import CampPersonesPrevistes from "./CampPersonesPrevistes.vue";
import { AVIS_MODIFICADA } from "../services/avisos";
import { dataHoraMadrid } from "../utils/formatData";

const props = defineProps<{
  modal: ModalCalendari;
  nova?: {
    espais: { id: string; name: string }[];
    espaiId: string;
    dia: string;
    hora: string;
    resum: string;
    valida: boolean;
    error: string;
  } | null;
  resumPendent: string;
  resumDetall: string;
  duradaMinuts: number;
  duradaDetall: number;
  durades: readonly number[];
  enviant: boolean;
  campAssistencia: string;
  errorDetall: string;
  okDetall: string;
  avisAforament: string;
  enviantAssistencia: boolean;
  potAnular: boolean;
  enviantAnulacio: boolean;
  potReprogramar: boolean;
  reprogramacioAmbAvis: boolean;
  diaHorari: string;
  horaHorari: string;
  diesReservables: string;
  enviantReprogramacio: boolean;
  potRegistrarAssistencia: boolean;
}>();

const emit = defineEmits<{
  tancar: [];
  triarDurada: [minuts: number];
  confirmar: [];
  desar: [];
  "update:campAssistencia": [valor: string];
  "update:diaHorari": [valor: string];
  "update:horaHorari": [valor: string];
  "update:espaiNova": [valor: string];
  "update:diaNova": [valor: string];
  "update:horaNova": [valor: string];
  canviarHorari: [];
  demanarAnulacio: [];
  tornarDetall: [];
  confirmarAnulacio: [];
}>();

const estatAvis = computed(() => {
  const avis = props.modal.tipus === "detall" ? props.modal.reserva.notice : null;
  if (!avis) {
    return "";
  }
  const tipus = avis.type === AVIS_MODIFICADA ? t("modal.avis.tipusModificacio") : t("modal.avis.tipusAnullacio");
  return avis.read_at
    ? t("modal.avis.llegit", { tipus, data: dataHoraMadrid(avis.read_at) })
    : t("modal.avis.pendent", { tipus });
});

const reservaBloquejada = computed(
  () =>
    props.modal.tipus === "detall" &&
    Boolean(props.modal.reserva.managed_by_responsible) &&
    !props.potReprogramar &&
    !props.potAnular,
);

function valorDe(event: Event): string {
  return (event.target as HTMLInputElement).value;
}

const dialeg = ref<HTMLDialogElement | null>(null);
const botoEnrere = ref<HTMLButtonElement | null>(null);
const idTitol = computed(() => {
  if (props.modal.tipus === "nova") {
    return "nova-titol";
  }
  if (props.modal.tipus === "crear") {
    return "confirma-titol";
  }
  if (props.modal.tipus === "detall") {
    return "detall-titol";
  }
  return "anula-titol";
});
let origen: HTMLElement | null = null;

function ocupat(): boolean {
  return props.enviant || props.enviantAnulacio || props.enviantAssistencia || props.enviantReprogramacio;
}

function onCancel(event: Event) {
  if (ocupat()) {
    event.preventDefault();
    return;
  }
  emit("tancar");
}

function onClose() {
  if (ocupat()) {
    dialeg.value?.showModal();
    return;
  }
  emit("tancar");
}

onMounted(() => {
  origen = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const el = dialeg.value;
  if (!el) {
    return;
  }
  el.addEventListener("cancel", onCancel);
  el.addEventListener("close", onClose);
  if (!el.open && typeof el.showModal === "function") {
    try {
      el.showModal();
    } catch {
      el.open = true;
    }
  }
  if (!el.open) {
    el.open = true;
  }
  if (props.modal.tipus === "confirmar-anulacio") {
    botoEnrere.value?.focus();
    return;
  }
  if (props.modal.tipus === "nova") {
    el.querySelector<HTMLElement>("#espai-nova")?.focus();
    return;
  }
  el.querySelector<HTMLElement>("h2")?.focus();
});

onUnmounted(() => {
  dialeg.value?.removeEventListener("cancel", onCancel);
  dialeg.value?.removeEventListener("close", onClose);
  if (origen && document.contains(origen)) {
    origen.focus();
  }
});
</script>

<template>
  <dialog ref="dialeg" class="modal modal-open" :aria-labelledby="idTitol">
    <form
      v-if="modal.tipus === 'nova' && nova"
      class="modal-box"
      @submit.prevent="emit('confirmar')"
    >
      <h2 id="nova-titol" class="font-semibold text-lg" tabindex="-1">{{ t("modal.nova.titol") }}</h2>
      <label class="mt-4 block font-medium" for="espai-nova">
        {{ t("modal.espai") }}
        <select
          id="espai-nova"
          class="select mt-2 w-full min-h-11 border border-base-300 bg-base-100"
          :value="nova.espaiId"
          :disabled="enviant"
          @change="emit('update:espaiNova', valorDe($event))"
        >
          <option v-for="espai in nova.espais" :key="espai.id" :value="espai.id">{{ espai.name }}</option>
        </select>
      </label>
      <label class="mt-4 block font-medium" for="dia-nova">
        {{ t("modal.dia") }}
        <input
          id="dia-nova"
          class="input mt-2 w-full min-h-11 border border-base-300 bg-base-100"
          type="date"
          :value="nova.dia"
          :disabled="enviant"
          @input="emit('update:diaNova', valorDe($event))"
        />
      </label>
      <label class="mt-4 block font-medium" for="hora-nova">
        {{ t("modal.horaInici") }}
        <input
          id="hora-nova"
          class="input mt-2 w-full min-h-11 border border-base-300 bg-base-100"
          type="time"
          step="1800"
          :value="nova.hora"
          :disabled="enviant"
          @input="emit('update:horaNova', valorDe($event))"
        />
      </label>
      <p class="mt-4 font-medium">{{ t("modal.durada") }}</p>
      <div class="selector-vista mt-2 flex flex-wrap gap-2" role="group" :aria-label="t('modal.durada')">
        <button
          v-for="minuts in durades"
          :key="minuts"
          class="btn min-h-11"
          :class="duradaMinuts === minuts ? 'btn-primary' : 'btn-outline'"
          type="button"
          :disabled="enviant"
          :aria-pressed="duradaMinuts === minuts"
          @click="emit('triarDurada', minuts)"
        >
          {{ etiquetaDurada(minuts) }}
        </button>
      </div>
      <CampPersonesPrevistes
        :model-value="campAssistencia"
        :disabled="enviant"
        @update:model-value="emit('update:campAssistencia', $event)"
      />
      <p v-if="avisAforament" class="mt-2 text-sm" data-avis-aforament>{{ avisAforament }}</p>
      <p v-if="errorDetall" class="mt-4 text-error" role="alert">{{ errorDetall }}</p>
      <p v-else-if="!nova.valida && nova.error" class="mt-4 text-error" role="alert">{{ nova.error }}</p>
      <p v-else-if="nova.resum" class="mt-4">{{ nova.resum }}</p>
      <div class="modal-action">
        <button class="btn btn-ghost min-h-11" type="button" :disabled="enviant" @click="emit('tancar')">
          <Icona nom="cancela" /> {{ t("comu.cancela") }}
        </button>
        <button class="btn btn-primary min-h-11" type="submit" :disabled="enviant || !nova.valida">
          <Icona nom="calendari" /> {{ enviant ? t("modal.reservant") : t("modal.reserva") }}
        </button>
      </div>
    </form>

    <form
      v-else-if="modal.tipus === 'crear'"
      class="modal-box"
      @submit.prevent="emit('confirmar')"
    >
      <h2 id="confirma-titol" class="font-semibold text-lg" tabindex="-1">{{ t("modal.confirmar.titol") }}</h2>
      <p class="py-4">{{ resumPendent }}</p>
      <p v-if="errorDetall" class="text-error" role="alert">{{ errorDetall }}</p>
      <p class="font-medium">{{ t("modal.durada") }}</p>
      <div class="selector-vista mt-2 flex flex-wrap gap-2" role="group" :aria-label="t('modal.durada')">
        <button
          v-for="minuts in durades"
          :key="minuts"
          class="btn min-h-11"
          :class="duradaMinuts === minuts ? 'btn-primary' : 'btn-outline'"
          type="button"
          :disabled="enviant"
          :aria-pressed="duradaMinuts === minuts"
          @click="emit('triarDurada', minuts)"
        >
          {{ etiquetaDurada(minuts) }}
        </button>
      </div>
      <CampPersonesPrevistes
        :model-value="campAssistencia"
        :disabled="enviant"
        @update:model-value="emit('update:campAssistencia', $event)"
      />
      <p v-if="avisAforament" class="mt-2 text-sm" data-avis-aforament>{{ avisAforament }}</p>
      <div class="modal-action">
        <button class="btn btn-ghost min-h-11" type="button" :disabled="enviant" @click="emit('tancar')">
          <Icona nom="cancela" /> {{ t("comu.cancela") }}
        </button>
        <button class="btn btn-primary min-h-11" type="submit" :disabled="enviant">
          <Icona nom="comprova" /> {{ enviant ? t("modal.reservant") : t("modal.confirma") }}
        </button>
      </div>
    </form>

    <form
      v-else-if="modal.tipus === 'detall'"
      class="modal-box"
      @submit.prevent="emit('desar')"
    >
      <h2 id="detall-titol" class="font-semibold text-lg" tabindex="-1">{{ t("modal.detall.titol") }}</h2>
      <p class="py-2">{{ resumDetall }}</p>
      <p v-if="modal.reserva.coordinator_name && !modal.reserva.mine" class="text-base-content/80">
        {{ modal.reserva.coordinator_name }}
      </p>
      <p v-if="reservaBloquejada" class="mt-1 text-sm" data-reserva-bloquejada>
        {{ t("modal.bloquejada") }}
      </p>
      <p v-if="estatAvis" class="mt-1 text-sm" data-estat-avis>{{ estatAvis }}</p>
      <p v-if="potReprogramar" class="text-sm text-base-content/80">
        {{ t("modal.reprogramaAjuda") }}
        <template v-if="reprogramacioAmbAvis"> {{ t("modal.reprogramaAvis") }}</template>
      </p>
      <section v-if="potReprogramar" class="mt-4 grid gap-3" aria-labelledby="horari-reserva">
        <h3 id="horari-reserva" class="font-medium">{{ t("modal.horari") }}</h3>
        <div>
          <label class="label" for="dia-reserva">{{ t("modal.dia") }}</label>
          <input
            id="dia-reserva"
            class="input w-full min-h-11 border border-base-300 bg-base-100"
            type="date"
            name="dia"
            :value="diaHorari"
            @input="emit('update:diaHorari', valorDe($event))"
          />
          <p v-if="diesReservables" class="mt-1 text-sm text-base-content/80">
            {{ t("modal.diesReservables", { dies: diesReservables }) }}
          </p>
        </div>
        <div>
          <label class="label" for="hora-reserva">{{ t("modal.hora") }}</label>
          <input
            id="hora-reserva"
            class="input w-full min-h-11 border border-base-300 bg-base-100"
            type="time"
            name="hora"
            :value="horaHorari"
            @input="emit('update:horaHorari', valorDe($event))"
          />
          <p class="mt-1 text-sm text-base-content/80">{{ t("modal.duradaDe", { durada: etiquetaDurada(duradaDetall) }) }}</p>
        </div>
        <button
          class="btn btn-outline min-h-11"
          type="button"
          :disabled="enviantReprogramacio"
          @click="emit('canviarHorari')"
        >
          <Icona nom="rellotge" /> {{ enviantReprogramacio ? t("modal.canviant") : t("modal.canviaHorari") }}
        </button>
      </section>
      <CampPersonesPrevistes
        v-if="potRegistrarAssistencia"
        :model-value="campAssistencia"
        :disabled="enviantAssistencia"
        :error-id="errorDetall ? 'persones-previstes-error' : undefined"
        @update:model-value="emit('update:campAssistencia', $event)"
      />
      <p v-if="errorDetall" id="persones-previstes-error" class="mt-2 text-error" role="alert">{{ errorDetall }}</p>
      <p v-else-if="okDetall" class="mt-2 text-success">{{ okDetall }}</p>
      <p v-if="avisAforament" class="mt-2 text-sm" data-avis-aforament>{{ avisAforament }}</p>
      <div class="modal-action flex-wrap gap-2">
        <button class="btn btn-ghost min-h-11" type="button" :disabled="enviantAssistencia" @click="emit('tancar')">
          <Icona nom="tanca" /> {{ t("comu.tanca") }}
        </button>
        <button
          v-if="potRegistrarAssistencia"
          class="btn btn-primary min-h-11"
          type="submit"
          :disabled="enviantAssistencia"
        >
          <Icona nom="desa" /> {{ enviantAssistencia ? t("modal.desant") : t("modal.desaPersones") }}
        </button>
        <button
          v-if="potAnular"
          class="btn btn-error min-h-11"
          type="button"
          @click="emit('demanarAnulacio')"
        >
          <Icona nom="cancela" /> {{ t("modal.anula") }}
        </button>
      </div>
    </form>

    <div v-else-if="modal.tipus === 'confirmar-anulacio'" class="modal-box">
      <h2 id="anula-titol" class="font-semibold text-lg" tabindex="-1">{{ t("modal.anular.titol") }}</h2>
      <p class="py-2">{{ resumDetall }}</p>
      <p v-if="modal.reserva.coordinator_name" class="text-base-content/80">{{ modal.reserva.coordinator_name }}</p>
      <p v-if="reprogramacioAmbAvis" class="mt-4">{{ t("modal.anular.avisCoordinador") }}</p>
      <p v-if="errorDetall" class="mt-2 text-error">{{ errorDetall }}</p>
      <div class="modal-action flex-wrap gap-2">
        <button
          ref="botoEnrere"
          class="btn btn-ghost min-h-11"
          type="button"
          :disabled="enviantAnulacio"
          @click="emit('tornarDetall')"
        >
          <Icona nom="enrere" /> {{ t("comu.enrere") }}
        </button>
        <button
          class="btn btn-error min-h-11"
          type="button"
          :disabled="enviantAnulacio"
          @click="emit('confirmarAnulacio')"
        >
          <Icona nom="cancela" /> {{ enviantAnulacio ? t("modal.anulant") : reprogramacioAmbAvis ? t("modal.anulaIAvisa") : t("modal.anula") }}
        </button>
      </div>
    </div>

  </dialog>
</template>
