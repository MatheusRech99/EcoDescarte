<script setup>
// Link do formulário de avaliação. A variável VITE_FORMS_URL, se definida, tem prioridade (útil para trocar sem editar o código).
const urlForms = import.meta.env.VITE_FORMS_URL || 'https://forms.gle/su6FXzeZjyVBPUHTA';
</script>

<template>
  <section class="bloco" aria-labelledby="t-avaliacao">
    <div class="container">
      <div v-revelar class="avaliacao">
        <div class="avaliacao-texto">
          <h2 id="t-avaliacao">Sua opinião melhora o EcoDescarte</h2>
          <p>Leva menos de dois minutos. Conte o que achou do site, o que foi fácil e o que podemos melhorar.</p>
        </div>
        <a class="btn btn-claro" :href="urlForms" target="_blank" rel="noopener noreferrer">
          Avaliar o site <span class="so-leitor">(abre em nova aba)</span>
        </a>
      </div>
    </div>
  </section>
</template>
