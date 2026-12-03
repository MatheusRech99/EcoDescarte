export async function buscarPontos() {
  const resposta = await fetch('/api/pontos');
  if (!resposta.ok) throw new Error('Falha ao carregar os pontos.');
  const { pontos } = await resposta.json();
  return pontos;
}

export async function enviarSugestao(dados) {
  const resposta = await fetch('/api/sugestoes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    const erro = new Error(corpo.erro || 'Não foi possível enviar agora. Tente novamente.');
    erro.campos = corpo.campos;
    throw erro;
  }
  return corpo;
}
