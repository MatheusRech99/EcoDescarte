<script setup>
import { inject, computed } from 'vue';
import { CATEGORIAS } from '../../shared/categorias.js';
import Contador from './Contador.vue';
import Icone from './Icone.vue';

const { pontos, carregando, erro } = inject('pontos');

const pronto = computed(() => !carregando.value && !erro.value);
const totalPontos = computed(() => (pronto.value ? pontos.value.length : null));
const totalCidades = computed(() => (pronto.value ? new Set(pontos.value.map((p) => p.cidade)).size : null));
</script>

<template>
  <header class="hero">
    <div class="container hero-grid">
      <div class="hero-texto">
        <p class="hero-selo"><Icone nome="folha" :tamanho="16" /> Projeto de extensão · TI Verde</p>
        <h1>EcoDescarte: Mapeamento de Lixo Eletrônico</h1>
        <p class="sub">
          Celulares, computadores e pilhas esquecidos em gavetas contêm metais valiosos e substâncias tóxicas.
          Descartados no lixo comum, contaminam o solo e a água. Entregues no ponto certo, voltam a ser matéria-prima.
          Encontre onde descartar perto de você e pratique a TI Verde: tecnologia com menos impacto no ambiente.
        </p>
        <div class="hero-cta">
          <a class="btn btn-claro" href="#pontos"><Icone nome="lupa" :tamanho="20" /> Encontrar um ponto de coleta</a>
          <a class="btn btn-fantasma" href="#sugerir">Indicar um local</a>
        </div>
        <div class="badges" aria-label="Alinhamento com os Objetivos de Desenvolvimento Sustentável da ONU">
          <span class="badge"><b>ODS 12</b> Consumo e Produção Responsáveis</span>
          <span class="badge"><b>ODS 11</b> Cidades e Comunidades Sustentáveis</span>
        </div>
      </div>

      <div class="hero-visual">
        <!-- Folha cujas nervuras são trilhas de uma placa de circuito -->
        <svg class="hero-art" viewBox="0 0 400 400" role="img"
             aria-label="Ilustração de uma folha cujas nervuras são trilhas de circuito eletrônico">
          <path class="folha" d="M200 36 C320 80 352 210 296 308 C262 364 218 372 200 372 C182 372 138 364 104 308 C48 210 80 80 200 36 Z" />
          <path class="trilha" d="M200 372 L200 120" />
          <path class="trilha" d="M200 300 L136 300 L108 272" />
          <path class="trilha" d="M200 250 L270 250 L296 224" />
          <path class="trilha" d="M200 200 L140 200 L120 180 L120 150" />
          <path class="trilha" d="M200 160 L256 160 L276 140" />
          <g class="nos">
            <circle class="halo" cx="200" cy="106" r="11" />
            <circle class="halo" cx="104" cy="268" r="9" />
            <circle class="halo" cx="300" cy="220" r="9" />
            <circle class="halo" cx="120" cy="140" r="9" />
            <circle class="halo" cx="280" cy="136" r="9" />
            <circle class="no" cx="200" cy="106" r="11" />
            <circle class="no" cx="104" cy="268" r="9" />
            <circle class="no" cx="300" cy="220" r="9" />
            <circle class="no" cx="120" cy="140" r="9" />
            <circle class="no" cx="280" cy="136" r="9" />
          </g>
        </svg>
        <span v-for="(c, i) in CATEGORIAS" :key="c.id" class="flutua" :class="`flutua-${i + 1}`"
              :style="{ '--c': c.cor }" :title="c.rotulo">
          <Icone :nome="c.id" :tamanho="22" />
        </span>
      </div>
    </div>

    <div class="container">
      <dl class="numeros" aria-label="O projeto em números">
        <div>
          <dt>pontos de coleta</dt>
          <dd><Contador :valor="totalPontos" /></dd>
        </div>
        <div>
          <dt>tipos de resíduo</dt>
          <dd><Contador :valor="CATEGORIAS.length" /></dd>
        </div>
        <div>
          <dt>{{ totalCidades === 1 ? 'cidade atendida' : 'cidades atendidas' }}</dt>
          <dd><Contador :valor="totalCidades" /></dd>
        </div>
        <div>
          <dt>metas da ONU</dt>
          <dd><Contador :valor="2" /></dd>
        </div>
      </dl>
    </div>

    <svg class="onda" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 44C200 92 420 4 720 34s520 56 720 6V80H0Z" />
    </svg>
  </header>
</template>
