<script setup>
import { ref, computed, watch, inject, onMounted, onBeforeUnmount } from 'vue';
import { CATEGORIAS } from '../../shared/categorias.js';
import PontoCard from './PontoCard.vue';
import MapaPontos from './MapaPontos.vue';
import Icone from './Icone.vue';

const {
  carregando, erro, busca, categoria, filtrados, carregar, limpar,
  localizacao, geoStatus, geoErro, usarLocalizacao, removerLocalizacao,
} = inject('pontos');

const mapaRef = ref(null);
const secaoRef = ref(null);
const selecao = ref({ id: null, n: 0 });

const reduzirMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function verNoMapa(ponto) {
  selecao.value = { id: ponto.id, n: selecao.value.n + 1 };
  irParaMapa('center');
}

function irParaMapa(bloco = 'start') {
  mapaRef.value?.$el.scrollIntoView({ behavior: reduzirMovimento() ? 'auto' : 'smooth', block: bloco });
}

// --- "Mostrar mais": poucos cards no celular para a página não virar uma lista interminável ---
const consultaCelular = window.matchMedia('(max-width: 700px)');
const ehCelular = ref(consultaCelular.matches);
const aoMudarTela = (e) => { ehCelular.value = e.matches; };

const mostrarTodos = ref(false);
const limite = computed(() => (ehCelular.value ? 3 : 6));
const visiveis = computed(() => (mostrarTodos.value ? filtrados.value : filtrados.value.slice(0, limite.value)));
const escondidos = computed(() => filtrados.value.length - visiveis.value.length);
watch([busca, categoria], () => { mostrarTodos.value = false; });

// --- Botão flutuante "Ver mapa" (celular): aparece quando a seção está na tela e o mapa não ---
const secaoVisivel = ref(false);
const mapaVisivel = ref(true);
const mostrarFab = computed(() => ehCelular.value && secaoVisivel.value && !mapaVisivel.value && !carregando.value && !erro.value);

let obsSecao = null;
let obsMapa = null;
onMounted(() => {
  consultaCelular.addEventListener('change', aoMudarTela);
  if (typeof IntersectionObserver === 'undefined') return;
  obsSecao = new IntersectionObserver(([e]) => { secaoVisivel.value = e.isIntersecting; });
  obsSecao.observe(secaoRef.value);
});
watch(mapaRef, (comp) => {
  obsMapa?.disconnect();
  if (!comp || typeof IntersectionObserver === 'undefined') return;
  obsMapa = new IntersectionObserver(([e]) => { mapaVisivel.value = e.isIntersecting; });
  obsMapa.observe(comp.$el);
});
onBeforeUnmount(() => {
  consultaCelular.removeEventListener('change', aoMudarTela);
  obsSecao?.disconnect();
  obsMapa?.disconnect();
});

const status = computed(() => {
  if (carregando.value || erro.value) return '';
  const n = filtrados.value.length;
  if (n === 0) return 'Nenhum ponto encontrado.';
  const base = n === 1 ? '1 ponto encontrado' : `${n} pontos encontrados`;
  return localizacao.value ? `${base}, do mais próximo para o mais distante.` : `${base}.`;
});

const msgGeo = computed(() => {
  if (geoStatus.value === 'buscando') return 'Buscando sua localização…';
  if (geoStatus.value === 'erro') return geoErro.value;
  if (geoStatus.value === 'ok') return 'Pontos ordenados pela distância até você. Sua localização não é enviada nem guardada.';
  return '';
});
</script>

<template>
  <section ref="secaoRef" class="bloco" id="pontos" aria-labelledby="t-pontos">
    <div class="container">
      <h2 class="titulo-secao" id="t-pontos">Pontos de coleta</h2>
      <p class="intro-secao">Busque pelo seu bairro ou cidade, escolha o tipo de resíduo ou deixe o site mostrar o ponto mais perto de você.</p>

      <div class="painel-busca" role="search">
        <div class="busca-linha">
          <div class="campo-busca">
            <label for="busca">Bairro ou cidade</label>
            <input id="busca" v-model="busca" type="search" placeholder="Ex.: Saguaçu, Aventureiro, Joinville" autocomplete="off" />
          </div>
          <button v-if="!localizacao" type="button" class="btn btn-contorno btn-local" :disabled="geoStatus === 'buscando'" @click="usarLocalizacao">
            <Icone nome="alvo" :tamanho="20" />
            {{ geoStatus === 'buscando' ? 'Localizando…' : 'Usar minha localização' }}
          </button>
          <button v-else type="button" class="btn btn-contorno btn-local" @click="removerLocalizacao">
            Remover localização
          </button>
        </div>
        <p class="aviso-geo" :class="{ 'aviso-geo-erro': geoStatus === 'erro' }" :role="geoStatus === 'erro' ? 'alert' : 'status'" v-if="msgGeo">{{ msgGeo }}</p>

        <div>
          <p id="rotulo-filtros" class="rotulo">Tipo de resíduo</p>
          <div class="chips" role="group" aria-labelledby="rotulo-filtros">
            <button type="button" class="chip" :aria-pressed="categoria === 'todos'" @click="categoria = 'todos'">Todos</button>
            <button
              v-for="c in CATEGORIAS"
              :key="c.id"
              type="button"
              class="chip"
              :style="{ '--c': c.cor }"
              :aria-pressed="categoria === c.id"
              @click="categoria = c.id"
            ><Icone :nome="c.id" :tamanho="18" />{{ c.rotulo }}</button>
          </div>
        </div>
      </div>

      <p class="status-resultados" aria-live="polite">{{ status }}</p>

      <div v-if="carregando" class="estado" role="status">Carregando pontos de coleta…</div>

      <div v-else-if="erro" class="estado estado-erro" role="alert">
        <p>{{ erro }}</p>
        <button type="button" class="btn btn-verde" @click="carregar">Tentar novamente</button>
      </div>

      <template v-else>
        <MapaPontos ref="mapaRef" :pontos="filtrados" :selecao="selecao" :categoria="categoria" :localizacao="localizacao" />

        <div v-if="filtrados.length" class="grid-pontos">
          <PontoCard v-for="(p, i) in visiveis" :key="p.id" v-revelar="i % 3" :ponto="p" @ver-no-mapa="verNoMapa" />
        </div>

        <div v-if="filtrados.length > limite" class="ver-mais">
          <button type="button" class="btn btn-contorno" :aria-expanded="mostrarTodos" @click="mostrarTodos = !mostrarTodos">
            <template v-if="mostrarTodos">Mostrar menos <Icone nome="seta_cima_curta" :tamanho="18" /></template>
            <template v-else>Mostrar mais {{ escondidos }} {{ escondidos === 1 ? 'ponto' : 'pontos' }} <Icone nome="seta_baixo" :tamanho="18" /></template>
          </button>
        </div>

        <div v-if="!filtrados.length" class="vazio">
          <p><strong>Nenhum ponto encontrado para essa busca.</strong><br />Tente outro bairro, outra cidade ou limpe os filtros.</p>
          <button type="button" class="btn btn-verde" @click="limpar">Limpar busca e filtros</button>
        </div>
      </template>

      <p class="aviso-exemplo">Confirme endereço e horário antes de ir: eles podem mudar sem aviso, e feriados não entram no selo "Aberto agora".</p>
    </div>

    <Transition name="fab">
      <button v-if="mostrarFab" type="button" class="fab-mapa" @click="irParaMapa('start')">
        <Icone nome="mapa" :tamanho="20" /> Ver mapa
      </button>
    </Transition>
  </section>
</template>
