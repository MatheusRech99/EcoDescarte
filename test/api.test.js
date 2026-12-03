import test from 'node:test';
import assert from 'node:assert/strict';

delete process.env.DATABASE_URL; // força o modo memória

const { default: pontos } = await import('../api/pontos.js');

function resFalsa() {
  return {
    codigo: 200, cabecalhos: {}, corpo: null,
    setHeader(k, v) { this.cabecalhos[k] = v; },
    status(c) { this.codigo = c; return this; },
    json(o) { this.corpo = o; return this; },
  };
}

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
