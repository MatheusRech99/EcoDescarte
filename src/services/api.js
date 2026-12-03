export async function buscarPontos() {
  const resposta = await fetch('/api/pontos');
  if (!resposta.ok) throw new Error('Falha ao carregar os pontos.');
  const { pontos } = await resposta.json();
  return pontos;
}
