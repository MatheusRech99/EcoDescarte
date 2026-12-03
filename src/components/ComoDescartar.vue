<script setup>
import Icone from './Icone.vue';

const passos = [
  {
    icone: 'cadeado',
    titulo: 'Prepare o aparelho',
    texto: 'Faça backup do que importa e apague seus dados pessoais. Retire pilhas e baterias removíveis e leve-as separadas.',
  },
  {
    icone: 'pino',
    titulo: 'Escolha o ponto certo',
    texto: 'Veja no mapa quem aceita o seu tipo de resíduo e confirme o horário antes de sair de casa.',
  },
  {
    icone: 'confere',
    titulo: 'Entregue e pronto',
    texto: 'O equipamento segue para reciclagem e os materiais voltam à cadeia produtiva, em vez de poluir o solo e a água.',
  },
];
</script>

<template>
  <section class="bloco como" aria-labelledby="t-como">
    <div class="container">
      <h2 class="titulo-secao" id="t-como">Como descartar certo</h2>
      <p class="intro-secao">Três passos simples para o seu eletrônico velho não virar problema ambiental.</p>

      <ol class="passos">
        <li v-for="(p, i) in passos" :key="p.titulo" v-revelar="i" class="passo">
          <span class="passo-icone"><Icone :nome="p.icone" :tamanho="28" /></span>
          <span class="passo-num" aria-hidden="true">{{ i + 1 }}</span>
          <h3>{{ p.titulo }}</h3>
          <p>{{ p.texto }}</p>
        </li>
      </ol>

      <p v-revelar class="dica">
        <strong>Bateria estufada ou danificada?</strong>
        Não perfure nem aperte. Guarde em local seco, longe de calor, e avise a equipe do ponto na hora da entrega.
      </p>
    </div>
  </section>
</template>
