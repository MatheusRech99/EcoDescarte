<script setup>
import { reactive, ref, nextTick } from 'vue';
import { CATEGORIAS } from '../../shared/categorias.js';
import { validarSugestao } from '../../shared/validar.js';
import { enviarSugestao } from '../services/api.js';
import Icone from './Icone.vue';

const vazio = () => ({ nome: '', endereco: '', residuos: [], email: '', website: '' });

const form = reactive(vazio());
const erros = ref({});
const erroGeral = ref('');
const enviando = ref(false);
const enviado = ref(false);
const nomeEnviado = ref('');
const protocolo = ref('');
const formEl = ref(null);
const sucessoEl = ref(null);

const ORDEM = ['nome', 'endereco', 'residuos', 'email'];

function focarPrimeiroErro() {
  const campo = ORDEM.find((c) => erros.value[c]);
  formEl.value?.querySelector(`[data-campo="${campo}"]`)?.focus();
}

async function enviar() {
  erroGeral.value = '';
  const { ok, erros: e } = validarSugestao(form);
  erros.value = e;
  if (!ok) {
    await nextTick();
    return focarPrimeiroErro();
  }

  enviando.value = true;
  try {
    const resposta = await enviarSugestao({ ...form });
    nomeEnviado.value = form.nome.trim();
    protocolo.value = resposta.id;
    enviado.value = true;
    await nextTick();
    sucessoEl.value?.focus();
  } catch (erro) {
    if (erro.campos) {
      erros.value = erro.campos;
      await nextTick();
      focarPrimeiroErro();
    } else {
      erroGeral.value = erro.message;
    }
  } finally {
    enviando.value = false;
  }
}

function indicarOutro() {
  Object.assign(form, vazio());
  erros.value = {};
  erroGeral.value = '';
  enviado.value = false;
  nextTick(() => formEl.value?.querySelector('[data-campo="nome"]')?.focus());
}
</script>

<template>
  <section class="bloco faixa-form" id="sugerir" aria-labelledby="t-sugerir">
    <svg class="onda-topo" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 80V40C240 0 480 70 760 36S1200 4 1440 40V80Z" />
    </svg>
    <div class="container form-layout">
      <div>
        <h2 class="titulo-secao" id="t-sugerir">Conhece um ponto que não está no mapa?</h2>
        <p class="intro-secao">
          Cada indicação ajuda o mapa a crescer e facilita o descarte correto na sua cidade.
          Preencha os dados do local e nós analisamos a sugestão.
        </p>
        <ol class="etapas-mini">
          <li><span><Icone nome="email" :tamanho="20" /></span><div><strong>Você indica</strong>Nome, endereço e o que o local aceita.</div></li>
          <li><span><Icone nome="lupa" :tamanho="20" /></span><div><strong>Nós conferimos</strong>Checamos endereço e horário antes de publicar.</div></li>
          <li><span><Icone nome="pino" :tamanho="20" /></span><div><strong>O ponto entra no mapa</strong>E ajuda outras pessoas a descartar certo.</div></li>
        </ol>
      </div>

      <div>
        <div v-if="enviado" ref="sucessoEl" class="sucesso" role="status" tabindex="-1">
          <h3>Sugestão enviada. Obrigado!</h3>
          <p>Recebemos a indicação de <strong>{{ nomeEnviado }}</strong>. Ela será analisada antes de entrar no mapa.</p>
          <p class="ajuda">Protocolo: {{ protocolo }}</p>
          <div class="acoes">
            <button type="button" class="btn btn-verde" @click="indicarOutro">Indicar outro ponto</button>
          </div>
        </div>

        <div v-else class="form-box">
          <form ref="formEl" novalidate @submit.prevent="enviar">
            <div class="linha">
              <label for="f-nome">Nome do local</label>
              <input id="f-nome" v-model="form.nome" data-campo="nome" type="text" autocomplete="off"
                     :class="{ invalido: erros.nome }" :aria-invalid="Boolean(erros.nome)" aria-describedby="e-nome" />
              <span id="e-nome" class="erro">{{ erros.nome }}</span>
            </div>

            <div class="linha">
              <label for="f-endereco">Endereço e bairro</label>
              <input id="f-endereco" v-model="form.endereco" data-campo="endereco" type="text" autocomplete="street-address"
                     :class="{ invalido: erros.endereco }" :aria-invalid="Boolean(erros.endereco)" aria-describedby="e-endereco" />
              <span id="e-endereco" class="erro">{{ erros.endereco }}</span>
            </div>

            <fieldset aria-describedby="e-residuos">
              <legend>Resíduos aceitos</legend>
              <div class="opcoes">
                <label v-for="(c, i) in CATEGORIAS" :key="c.id" class="opcao">
                  <input v-model="form.residuos" type="checkbox" :value="c.id" :data-campo="i === 0 ? 'residuos' : null" />
                  <span class="opcao-icone" :style="{ '--c': c.cor }"><Icone :nome="c.id" :tamanho="18" /></span>
                  {{ c.rotulo }}
                </label>
              </div>
              <span id="e-residuos" class="erro">{{ erros.residuos }}</span>
            </fieldset>

            <div class="linha">
              <label for="f-email">Seu e-mail</label>
              <input id="f-email" v-model="form.email" data-campo="email" type="email" autocomplete="email"
                     :class="{ invalido: erros.email }" :aria-invalid="Boolean(erros.email)" aria-describedby="a-email e-email" />
              <span id="a-email" class="ajuda">Usamos apenas para avisar sobre o andamento da sua sugestão.</span>
              <span id="e-email" class="erro">{{ erros.email }}</span>
            </div>

            <!-- Campo-isca contra robôs: invisível para pessoas -->
            <div class="isca" aria-hidden="true">
              <label>Não preencha este campo
                <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
              </label>
            </div>

            <p v-if="erroGeral" class="erro" role="alert">{{ erroGeral }}</p>

            <button type="submit" class="btn btn-verde" :disabled="enviando">
              {{ enviando ? 'Enviando…' : 'Enviar sugestão' }}
            </button>
          </form>
        </div>
      </div>
    </div>
    <svg class="onda-base" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 0V40C260 80 520 10 800 44S1220 70 1440 36V0Z" />
    </svg>
  </section>
</template>
