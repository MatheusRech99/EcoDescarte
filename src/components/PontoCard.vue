<script setup>
import { ROTULO_POR_ID, COR_POR_ID } from '../../shared/categorias.js';
import { formatarDistancia } from '../../shared/geo.js';
import Icone from './Icone.vue';

defineProps({ ponto: { type: Object, required: true } });
defineEmits(['ver-no-mapa']);

const rota = (p) =>
  'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(`${p.nome} ${p.endereco}`);
</script>

<template>
  <article class="card">
    <div class="card-selos" v-if="ponto.situacao || ponto.distanciaKm !== null">
      <span v-if="ponto.situacao" class="selo" :class="ponto.situacao.aberto ? 'selo-aberto' : 'selo-fechado'">
        <i class="ponto-status" aria-hidden="true"></i>
        {{ ponto.situacao.aberto ? 'Aberto agora' : 'Fechado agora' }}
        <span v-if="ponto.situacao.detalhe" class="selo-detalhe">· {{ ponto.situacao.detalhe }}</span>
      </span>
      <span v-if="ponto.distanciaKm !== null" class="selo selo-distancia">
        <Icone nome="alvo" :tamanho="14" /> a {{ formatarDistancia(ponto.distanciaKm) }}
      </span>
    </div>

    <h3>{{ ponto.nome }}</h3>

    <dl>
      <div class="info">
        <dt><Icone nome="pino" :tamanho="16" /> Endereço</dt>
        <dd>{{ ponto.endereco }}</dd>
      </div>
      <div class="info">
        <dt><Icone nome="relogio" :tamanho="16" /> Horário de funcionamento</dt>
        <dd class="quebra">{{ ponto.horario }}</dd>
      </div>
      <div class="info">
        <dt>Resíduos aceitos</dt>
        <dd>
          <ul class="tags">
            <li v-for="id in ponto.residuos" :key="id" class="tag" :style="{ '--c': COR_POR_ID[id] }">
              <Icone :nome="id" :tamanho="14" />{{ ROTULO_POR_ID[id] ?? id }}
            </li>
          </ul>
        </dd>
      </div>
    </dl>

    <div class="card-acoes">
      <button type="button" class="btn btn-contorno" @click="$emit('ver-no-mapa', ponto)">
        <Icone nome="mapa" :tamanho="18" /> Ver no mapa
      </button>
      <a class="btn btn-verde" :href="rota(ponto)" target="_blank" rel="noopener noreferrer">
        <Icone nome="rota" :tamanho="18" /> Como chegar
        <span class="so-leitor">(abre em nova aba)</span>
      </a>
    </div>
  </article>
</template>
