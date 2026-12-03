<script setup>
import { provide } from 'vue';
import { usePontos } from './composables/usePontos.js';
import TemaToggle from './components/TemaToggle.vue';
import HeroSection from './components/HeroSection.vue';
import SecaoPontos from './components/SecaoPontos.vue';
import ComoDescartar from './components/ComoDescartar.vue';
import FormSugestao from './components/FormSugestao.vue';
import AvaliacaoCta from './components/AvaliacaoCta.vue';
import RodapeProjeto from './components/RodapeProjeto.vue';

// Os pontos são carregados uma única vez e compartilhados (hero mostra os números, a seção mostra a lista).
provide('pontos', usePontos());
</script>

<template>
  <a class="skip-link" href="#pontos">Ir para os pontos de coleta</a>
  <TemaToggle />
  <HeroSection />
  <main>
    <SecaoPontos />
    <ComoDescartar />
    <FormSugestao />
    <AvaliacaoCta />
  </main>
  <RodapeProjeto />
</template>
