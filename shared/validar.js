import { IDS_CATEGORIAS } from './categorias.js';

export const LIMITES = { nome: 120, endereco: 200, email: 254 };
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Valida e normaliza uma sugestão de ponto de coleta.
 * Roda no navegador (feedback imediato) e na API (a validação que vale).
 */
export function validarSugestao(entrada) {
  const dados = {
    nome: String(entrada?.nome ?? '').trim(),
    endereco: String(entrada?.endereco ?? '').trim(),
    email: String(entrada?.email ?? '').trim().toLowerCase(),
    residuos: Array.isArray(entrada?.residuos)
      ? [...new Set(entrada.residuos.filter((id) => IDS_CATEGORIAS.includes(id)))]
      : [],
  };

  const erros = {};
  if (!dados.nome) erros.nome = 'Informe o nome do local.';
  else if (dados.nome.length > LIMITES.nome) erros.nome = `Use no máximo ${LIMITES.nome} caracteres.`;

  if (!dados.endereco) erros.endereco = 'Informe o endereço e o bairro.';
  else if (dados.endereco.length > LIMITES.endereco) erros.endereco = `Use no máximo ${LIMITES.endereco} caracteres.`;

  if (dados.residuos.length === 0) erros.residuos = 'Marque ao menos um tipo de resíduo.';

  if (!REGEX_EMAIL.test(dados.email) || dados.email.length > LIMITES.email) {
    erros.email = 'Informe um e-mail válido, como nome@exemplo.com.';
  }

  return { ok: Object.keys(erros).length === 0, erros, dados };
}
