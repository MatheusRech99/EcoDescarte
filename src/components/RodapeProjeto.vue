<script setup>
import Icone from './Icone.vue';
</script>

<template>
  <footer>
    <div class="container">
      <div class="rodape-grid">
        <div>
          <p class="rodape-marca"><Icone nome="folha" :tamanho="22" /> EcoDescarte</p>
          <p>Mapeamento de Lixo Eletrônico e TI Verde, desenvolvido como Atividade Extensionista no curso de Análise e Desenvolvimento de Sistemas da UNINTER, polo Joinville.</p>
          <p>Alinhado aos ODS 11 (Cidades e Comunidades Sustentáveis) e ODS 12 (Consumo e Produção Responsáveis) da ONU.</p>
        </div>
        <nav aria-label="Atalhos do site">
          <h2>Navegue</h2>
          <ul class="rodape-links">
            <li><a href="#pontos">Pontos de coleta</a></li>
            <li><a href="#t-como">Como descartar certo</a></li>
            <li><a href="#sugerir">Indicar um local</a></li>
            <li><a href="#t-avaliacao">Avaliar o site</a></li>
          </ul>
        </nav>
        <div>
          <h2>Saiba mais</h2>
          <ul class="rodape-links">
            <li><a href="https://brasil.un.org/pt-br/sdgs/11" target="_blank" rel="noopener noreferrer">ODS 11 na ONU Brasil</a></li>
            <li><a href="https://brasil.un.org/pt-br/sdgs/12" target="_blank" rel="noopener noreferrer">ODS 12 na ONU Brasil</a></li>
            <li><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">Dados do mapa: OpenStreetMap</a></li>
          </ul>
          <h2 class="rodape-sub">Créditos</h2>
          <p>Desenvolvimento: Matheus H. Rech</p>
          <p>RU 4771817</p>
        </div>
      </div>
      <p class="rodape-privacidade">Privacidade: o e-mail enviado ao indicar um local é usado só para retorno sobre a sugestão.</p>
      <p class="mensagem-final">Lixo eletrônico não é lixo comum. Descarte no lugar certo e ajude a fechar o ciclo.</p>
      <a class="topo" href="#app">
        <Icone nome="seta_cima" :tamanho="18" /> Voltar ao topo
      </a>
    </div>
  </footer>
</template>
