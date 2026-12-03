import { validarSugestao } from '../shared/validar.js';
import { salvarSugestao } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ erro: 'Método não permitido.' });
  }

  const corpo = req.body && typeof req.body === 'object' ? req.body : {};

  // Campo-isca ("honeypot"): pessoas não o veem, robôs preenchem. Fingimos sucesso e descartamos.
  if (typeof corpo.website === 'string' && corpo.website.trim() !== '') {
    return res.status(201).json({ id: 'descartado' });
  }

  const { ok, erros, dados } = validarSugestao(corpo);
  if (!ok) {
    return res.status(400).json({ erro: 'Revise os campos destacados.', campos: erros });
  }

  try {
    const id = await salvarSugestao(dados);
    return res.status(201).json({ id });
  } catch (erro) {
    console.error('[api/sugestoes]', erro);
    return res.status(500).json({ erro: 'Não foi possível registrar a sugestão agora. Tente novamente em instantes.' });
  }
}
