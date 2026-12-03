import test from 'node:test';
import assert from 'node:assert/strict';

delete process.env.DATABASE_URL; // força o modo memória

const { default: pontos } = await import('../api/pontos.js');
const { default: sugestoes } = await import('../api/sugestoes.js');
const { validarSugestao } = await import('../shared/validar.js');

function resFalsa() {
  return {
    codigo: 200, cabecalhos: {}, corpo: null,
    setHeader(k, v) { this.cabecalhos[k] = v; },
    status(c) { this.codigo = c; return this; },
    json(o) { this.corpo = o; return this; },
  };
}

const valida = { nome: 'Ponto Teste', endereco: 'Rua A, 1, Centro', residuos: ['baterias'], email: 'Ana@Exemplo.com' };

test('GET /api/pontos devolve os pontos cadastrados', async () => {
  const res = resFalsa();
  await pontos({ method: 'GET' }, res);
  assert.equal(res.codigo, 200);
  assert.equal(res.corpo.pontos.length, 9);
  assert.ok(res.corpo.pontos.every((p) => typeof p.lat === 'number' && Array.isArray(p.residuos)));
});

test('POST /api/pontos é rejeitado com 405', async () => {
  const res = resFalsa();
  await pontos({ method: 'POST' }, res);
  assert.equal(res.codigo, 405);
});

test('POST /api/sugestoes inválida devolve 400 com erros por campo', async () => {
  const res = resFalsa();
  await sugestoes({ method: 'POST', body: { nome: '', endereco: '', residuos: [], email: 'x' } }, res);
  assert.equal(res.codigo, 400);
  assert.deepEqual(Object.keys(res.corpo.campos).sort(), ['email', 'endereco', 'nome', 'residuos']);
});

test('POST /api/sugestoes válida devolve 201 com id', async () => {
  const res = resFalsa();
  await sugestoes({ method: 'POST', body: valida }, res);
  assert.equal(res.codigo, 201);
  assert.ok(res.corpo.id);
});

test('honeypot preenchido é descartado sem erro', async () => {
  const res = resFalsa();
  await sugestoes({ method: 'POST', body: { ...valida, website: 'http://spam.example' } }, res);
  assert.equal(res.codigo, 201);
  assert.equal(res.corpo.id, 'descartado');
});

test('validação normaliza e ignora categorias desconhecidas', () => {
  const { ok, dados } = validarSugestao({ ...valida, residuos: ['baterias', 'baterias', 'inexistente'] });
  assert.equal(ok, true);
  assert.deepEqual(dados.residuos, ['baterias']);
  assert.equal(dados.email, 'ana@exemplo.com');
});
