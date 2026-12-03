<script setup>
import { provide } from 'vue';
import { usePontos } from './composables/usePontos.js';
import TemaToggle from './components/TemaToggle.vue';
import HeroSection from './components/HeroSection.vue';

// Os pontos são carregados uma única vez e compartilhados (hero mostra os números, a seção mostra a lista).
provide('pontos', usePontos());
</script>

<template>
  <TemaToggle />
  <HeroSection />
</template>
