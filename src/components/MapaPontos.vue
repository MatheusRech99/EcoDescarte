<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { COR_POR_ID, ROTULO_POR_ID } from '../../shared/categorias.js';
import { formatarDistancia } from '../../shared/geo.js';
import { svgIcone } from '../icones.js';

const props = defineProps({
  pontos: { type: Array, required: true },
  selecao: { type: Object, default: () => ({ id: null, n: 0 }) },
  categoria: { type: String, default: 'todos' },
  localizacao: { type: Object, default: null },
});

const elemento = ref(null);
let mapa = null;
let camada = null;
let camadaVoce = null;
const marcadores = new Map();

// O corpo do pino é um anel com as cores dos resíduos aceitos; com filtro ativo, mostra o ícone da categoria.
function iconePino(ponto) {
  const cores = ponto.residuos.map((id) => COR_POR_ID[id]).filter(Boolean);
  const lista = cores.length ? cores : ['#2e7d32'];
  const passo = 100 / lista.length;
  const fundo = lista.length === 1
    ? lista[0]
    : `conic-gradient(${lista.map((c, i) => `${c} ${i * passo}% ${(i + 1) * passo}%`).join(', ')})`;
  const filtro = props.categoria !== 'todos' && COR_POR_ID[props.categoria];
  const miolo = filtro ? svgIcone(props.categoria, { tamanho: 13, traco: 2.4 }) : '';
  return L.divIcon({
    className: 'pino',
    html: `<span style="background:${fundo}"><i style="color:${filtro ? COR_POR_ID[props.categoria] : 'transparent'}">${miolo}</i></span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -30],
  });
}

const iconeVoce = L.divIcon({
  className: 'pino-voce',
  html: '<span></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const escapar = (texto) =>
  String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function conteudoPopup(p) {
  const rota = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(`${p.nome} ${p.endereco}`);
  const tags = p.residuos
    .map((id) => `<span class="popup-tag" style="--c:${COR_POR_ID[id]}">${escapar(ROTULO_POR_ID[id] ?? id)}</span>`)
    .join('');
  const distancia = p.distanciaKm != null ? `<span class="popup-dist">a ${formatarDistancia(p.distanciaKm)} de você</span>` : '';
  return `<strong>${escapar(p.nome)}</strong>${distancia}<span class="popup-end">${escapar(p.endereco)}</span>` +
    `<span class="popup-tags">${tags}</span>` +
    `<a href="${rota}" target="_blank" rel="noopener noreferrer">Como chegar (Google Maps)</a>`;
}

function enquadrar() {
  if (!mapa) return;
  const coordenadas = [];
  if (props.localizacao) {
    // Com localização ativa, a lista vem ordenada por distância: enquadra você e os 3 mais próximos.
    coordenadas.push([props.localizacao.lat, props.localizacao.lng]);
    props.pontos.slice(0, 3).forEach((p) => coordenadas.push([p.lat, p.lng]));
  } else {
    props.pontos.forEach((p) => coordenadas.push([p.lat, p.lng]));
  }
  if (coordenadas.length) mapa.fitBounds(L.latLngBounds(coordenadas), { padding: [40, 40], maxZoom: 15 });
}

function desenhar() {
  if (!mapa) return;
  camada.clearLayers();
  marcadores.clear();
  props.pontos.forEach((p) => {
    const marcador = L.marker([p.lat, p.lng], { icon: iconePino(p), title: p.nome })
      .bindPopup(conteudoPopup(p))
      .addTo(camada);
    marcadores.set(p.id, marcador);
  });
  enquadrar();
}

function desenharVoce() {
  if (!mapa) return;
  camadaVoce.clearLayers();
  if (props.localizacao) {
    L.marker([props.localizacao.lat, props.localizacao.lng], { icon: iconeVoce, title: 'Você está aqui', keyboard: false })
      .addTo(camadaVoce);
  }
}

onMounted(() => {
  mapa = L.map(elemento.value, { scrollWheelZoom: false }).setView([-26.3, -48.85], 10);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; contribuidores do <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mapa);
  camada = L.layerGroup().addTo(mapa);
  camadaVoce = L.layerGroup().addTo(mapa);
  desenharVoce();
  desenhar();
});

// A lista é recalculada a cada minuto (selo "aberto agora"); só redesenha se algo visível no mapa mudou.
const assinatura = () =>
  `${props.categoria}|${props.localizacao?.lat},${props.localizacao?.lng}|${props.pontos.map((p) => p.id).join(',')}`;
watch(assinatura, desenhar);
watch(() => props.localizacao, desenharVoce);

watch(() => props.selecao, ({ id }) => {
  const marcador = marcadores.get(id);
  if (!marcador || !mapa) return;
  mapa.flyTo(marcador.getLatLng(), 16, { duration: 0.8 });
  marcador.openPopup();
});

onBeforeUnmount(() => mapa?.remove());
</script>

<template>
  <div ref="elemento" class="mapa" role="region" aria-label="Mapa com os pontos de coleta"></div>
</template>
