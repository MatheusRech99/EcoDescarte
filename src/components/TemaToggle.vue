<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import Icone from './Icone.vue';

const CHAVE = 'ecodescarte-tema';
const raiz = document.documentElement;

// O script do index.html já definiu data-theme antes da pintura; aqui só lemos e mantemos em sincronia.
const escuro = ref(raiz.dataset.theme === 'dark');

function aplicar(valor) {
  escuro.value = valor === 'dark';
  raiz.dataset.theme = valor;
}

function guardado() {
  try { return localStorage.getItem(CHAVE); } catch { return null; }
}

function alternar() {
  const novo = escuro.value ? 'light' : 'dark';
  aplicar(novo);
  try { localStorage.setItem(CHAVE, novo); } catch { /* navegação privada: vale só nesta visita */ }
}

// Sem escolha salva, acompanha o sistema se ele mudar durante a visita.
const consulta = window.matchMedia('(prefers-color-scheme: dark)');
const aoMudarSistema = (e) => { if (!guardado()) aplicar(e.matches ? 'dark' : 'light'); };
onMounted(() => consulta.addEventListener('change', aoMudarSistema));
onBeforeUnmount(() => consulta.removeEventListener('change', aoMudarSistema));
</script>

<template>
  <button type="button" class="tema-toggle" :aria-pressed="escuro" @click="alternar">
    <Icone :key="escuro" :nome="escuro ? 'sol' : 'lua'" :tamanho="22" />
    <span class="so-leitor">Modo escuro</span>
  </button>
</template>
