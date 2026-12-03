// v-revelar: o elemento aparece com um fade-up quando entra na tela.
// Sem IntersectionObserver ou com "reduzir movimento", nada é escondido.
const reduzir = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let observador = null;
function obter() {
  if (observador || typeof IntersectionObserver === 'undefined') return observador;
  observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        entrada.target.classList.add('visivel');
        observador.unobserve(entrada.target);
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -5% 0px' },
  );
  return observador;
}

export default {
  mounted(el, { value }) {
    const obs = obter();
    if (!obs || reduzir()) return;
    if (value !== undefined) el.style.setProperty('--i', value);
    el.classList.add('revelar');
    obs.observe(el);
  },
  unmounted(el) {
    observador?.unobserve(el);
  },
};
