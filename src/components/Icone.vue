<script setup>
import { ICONES } from '../icones.js';

defineProps({
  nome: { type: String, required: true },
  tamanho: { type: [Number, String], default: 20 },
});
</script>

<template>
  <svg class="icone" :width="tamanho" :height="tamanho" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path :d="ICONES[nome]" />
  </svg>
</template>
