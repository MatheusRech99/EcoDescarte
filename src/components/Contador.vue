<script setup>
import { ref, watch, onBeforeUnmount } from 'vue';

const props = defineProps({ valor: { type: Number, default: null } });

const exibido = ref(null);
let quadro = 0;

function animar(destino) {
  cancelAnimationFrame(quadro);
  if (destino === null) { exibido.value = null; return; }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || destino === 0) {
    exibido.value = destino;
    return;
  }
  const inicio = performance.now();
  const duracao = 900;
  const passo = (agora) => {
    const t = Math.min(1, (agora - inicio) / duracao);
    exibido.value = Math.round(destino * (1 - (1 - t) ** 3));
    if (t < 1) quadro = requestAnimationFrame(passo);
  };
  quadro = requestAnimationFrame(passo);
}

watch(() => props.valor, animar, { immediate: true });
onBeforeUnmount(() => cancelAnimationFrame(quadro));
</script>

<template>
  <span>{{ exibido ?? '–' }}</span>
</template>
