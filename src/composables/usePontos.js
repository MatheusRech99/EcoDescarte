import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { buscarPontos } from '../services/api.js';
import { distanciaKm } from '../../shared/geo.js';
import { statusHorario } from '../../shared/horario.js';

const normalizar = (texto) =>
  String(texto).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

const MENSAGENS_GEO = {
  1: 'Sem permissão para acessar sua localização. Libere no navegador ou busque pelo bairro.',
  2: 'Não foi possível descobrir sua localização agora. Busque pelo bairro.',
  3: 'A localização demorou demais para responder. Tente de novo ou busque pelo bairro.',
};

export function usePontos() {
  const pontos = ref([]);
  const carregando = ref(true);
  const erro = ref('');
  const busca = ref('');
  const categoria = ref('todos');

  // "agora" é reativo para o selo "Aberto agora" se atualizar sozinho.
  const agora = ref(new Date());
  let relogio = null;

  const localizacao = ref(null);
  const geoStatus = ref('ocioso'); // ocioso | buscando | ok | erro
  const geoErro = ref('');

  async function carregar() {
    carregando.value = true;
    erro.value = '';
    try {
      pontos.value = await buscarPontos();
    } catch {
      erro.value = 'Não foi possível carregar os pontos agora. Verifique sua conexão e tente de novo.';
    } finally {
      carregando.value = false;
    }
  }

  function usarLocalizacao() {
    if (!navigator.geolocation) {
      geoStatus.value = 'erro';
      geoErro.value = 'Seu navegador não oferece localização. Busque pelo bairro.';
      return;
    }
    geoStatus.value = 'buscando';
    geoErro.value = '';
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        localizacao.value = { lat: coords.latitude, lng: coords.longitude };
        geoStatus.value = 'ok';
      },
      (e) => {
        geoStatus.value = 'erro';
        geoErro.value = MENSAGENS_GEO[e.code] ?? MENSAGENS_GEO[2];
      },
      { timeout: 10000, maximumAge: 300000 },
    );
  }

  function removerLocalizacao() {
    localizacao.value = null;
    geoStatus.value = 'ocioso';
    geoErro.value = '';
  }

  const filtrados = computed(() => {
    const termo = normalizar(busca.value);
    const origem = localizacao.value;
    const lista = pontos.value
      .filter((p) => {
        const passaBusca =
          termo === '' || normalizar(`${p.nome} ${p.endereco} ${p.bairro} ${p.cidade}`).includes(termo);
        const passaCategoria = categoria.value === 'todos' || p.residuos.includes(categoria.value);
        return passaBusca && passaCategoria;
      })
      .map((p) => ({
        ...p,
        distanciaKm: origem ? distanciaKm(origem, p) : null,
        situacao: statusHorario(p.horario, agora.value),
      }));
    return origem ? lista.sort((a, b) => a.distanciaKm - b.distanciaKm) : lista;
  });

  function limpar() {
    busca.value = '';
    categoria.value = 'todos';
  }

  onMounted(() => {
    carregar();
    relogio = setInterval(() => { agora.value = new Date(); }, 60000);
  });
  onBeforeUnmount(() => clearInterval(relogio));

  return {
    pontos, carregando, erro, busca, categoria, filtrados, carregar, limpar,
    localizacao, geoStatus, geoErro, usarLocalizacao, removerLocalizacao,
  };
}
