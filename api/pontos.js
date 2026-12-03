import { listarPontos } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ erro: 'Método não permitido.' });
  }
  try {
    const pontos = await listarPontos();
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return res.status(200).json({ pontos });
  } catch (erro) {
    console.error('[api/pontos]', erro);
    return res.status(500).json({ erro: 'Não foi possível carregar os pontos agora.' });
  }
}
