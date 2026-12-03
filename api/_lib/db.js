import { neon } from '@neondatabase/serverless';
import { SEED_PONTOS } from './seed.js';

const url = process.env.DATABASE_URL;
const sql = url ? neon(url) : null;

// Modo memória: usado quando não há DATABASE_URL (desenvolvimento e testes).
const memoria = {
  pontos: SEED_PONTOS.map((p) => ({ ...p, ativo: true })),
  sugestoes: [],
};

if (!sql) {
  console.warn('[EcoDescarte] DATABASE_URL não definida: usando memória (nada é gravado de forma permanente).');
}

let preparo = null;

/** Cria as tabelas e popula os pontos de exemplo na primeira execução. */
function preparar() {
  if (!sql) return Promise.resolve();
  if (!preparo) {
    preparo = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS pontos (
          id        TEXT PRIMARY KEY,
          nome      TEXT NOT NULL,
          endereco  TEXT NOT NULL,
          bairro    TEXT NOT NULL,
          cidade    TEXT NOT NULL,
          horario   TEXT NOT NULL,
          residuos  JSONB NOT NULL,
          lat       DOUBLE PRECISION NOT NULL,
          lng       DOUBLE PRECISION NOT NULL,
          ativo     BOOLEAN NOT NULL DEFAULT TRUE
        )`;
      const [{ n }] = await sql`SELECT COUNT(*)::int AS n FROM pontos`;
      if (n === 0) {
        for (const p of SEED_PONTOS) {
          await sql`
            INSERT INTO pontos (id, nome, endereco, bairro, cidade, horario, residuos, lat, lng)
            VALUES (${p.id}, ${p.nome}, ${p.endereco}, ${p.bairro}, ${p.cidade}, ${p.horario},
                    ${JSON.stringify(p.residuos)}::jsonb, ${p.lat}, ${p.lng})`;
        }
      }
    })().catch((erro) => {
      preparo = null; // tenta de novo na próxima requisição
      throw erro;
    });
  }
  return preparo;
}

export async function listarPontos() {
  if (!sql) return memoria.pontos.filter((p) => p.ativo !== false).map(({ ativo, ...p }) => p);
  await preparar();
  return sql`
    SELECT id, nome, endereco, bairro, cidade, horario, residuos, lat, lng
    FROM pontos WHERE ativo ORDER BY cidade, nome`;
}
