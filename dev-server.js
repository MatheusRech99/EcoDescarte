// Servidor de desenvolvimento: executa as funções de api/ como a Vercel faria.
// Alternativa oficial: "npx vercel dev".
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = path.dirname(fileURLToPath(import.meta.url));
const PORTA = Number(process.env.API_PORT) || 3001;

// Carrega .env sem dependências extras.
const arquivoEnv = path.join(raiz, '.env');
if (fs.existsSync(arquivoEnv)) {
  for (const linha of fs.readFileSync(arquivoEnv, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[2] !== '' && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

http
  .createServer(async (req, res) => {
    res.status = (codigo) => { res.statusCode = codigo; return res; };
    res.json = (obj) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(obj));
      return res;
    };

    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    req.query = Object.fromEntries(searchParams);
    const rota = pathname.match(/^\/api\/([a-z0-9-]+)$/);
    const arquivo = rota && path.join(raiz, 'api', `${rota[1]}.js`);
    if (!arquivo || !fs.existsSync(arquivo)) return res.status(404).json({ erro: 'Rota não encontrada.' });

    const partes = [];
    for await (const parte of req) partes.push(parte);
    const texto = Buffer.concat(partes).toString('utf8');
    try {
      req.body = texto && (req.headers['content-type'] || '').includes('json') ? JSON.parse(texto) : texto || undefined;
    } catch {
      return res.status(400).json({ erro: 'JSON inválido.' });
    }

    try {
      const modulo = await import(pathToFileURL(arquivo).href);
      await modulo.default(req, res);
    } catch (erro) {
      console.error(erro);
      if (!res.writableEnded) res.status(500).json({ erro: 'Erro interno.' });
    }
  })
  .listen(PORTA, () => console.log(`[api] http://localhost:${PORTA}/api/pontos`));
