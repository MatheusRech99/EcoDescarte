# EcoDescarte: Mapeamento de Lixo Eletrônico e TI Verde

Projeto de extensão universitária (UNINTER, ADS) alinhado aos ODS 11 e 12 da ONU.

**Stack:** Vue 3 + Vite (front) · funções Node em `api/` (back, serverless) · Postgres Neon (banco) · Leaflet + OpenStreetMap (mapa).
Tudo roda no plano gratuito da Vercel e do Neon.

## Rodar localmente

```bash
npm install
cp .env.example .env     # opcional: sem DATABASE_URL a API usa memória
npm run dev              # front em http://localhost:5173, API em :3001
npm test                 # testes da API e da validação
```

## Publicar na Vercel (grátis)

1. Suba o projeto para um repositório no GitHub.
2. Na Vercel: **Add New → Project**, importe o repositório. O preset Vite é detectado sozinho (build `npm run build`, saída `dist`). A pasta `api/` vira funções serverless automaticamente.
3. Banco: no projeto da Vercel, aba **Storage → Neon (Postgres)** e conecte um banco gratuito. Isso cria a variável `DATABASE_URL`. As tabelas e os pontos iniciais são criados no primeiro acesso.
4. (Opcional) O botão "Avaliar o site" já aponta para o formulário do projeto (`https://forms.gle/su6FXzeZjyVBPUHTA`). Para trocar o link sem editar o código, defina `VITE_FORMS_URL` em **Settings → Environment Variables**.
5. Faça um novo deploy (**Deployments → Redeploy**) para aplicar as variáveis.

## Como funciona

| Rota | O que faz |
|---|---|
| `GET /api/pontos` | Lista os pontos ativos (cache de 60 s na borda). |
| `POST /api/sugestoes` | Valida no servidor e grava a sugestão com status `pendente`. |

- `shared/` contém categorias e validação usadas pelo navegador **e** pela API (uma única fonte de regras).
- Proteção básica contra robôs: campo-isca (honeypot) no formulário.
- Sem `DATABASE_URL`, a API usa memória (serve para desenvolver, mas não guarda nada entre execuções).

## Publicar uma sugestão no mapa

As sugestões ficam na tabela `sugestoes` (status `pendente`). Para publicar uma, insira o local em `pontos` e marque a sugestão como aprovada:

```sql
INSERT INTO pontos (id, nome, endereco, bairro, cidade, horario, residuos, lat, lng)
VALUES ('slug-do-local', 'Nome', 'Rua X, 10, Bairro, Cidade - UF', 'Bairro', 'Cidade',
        'Segunda a sexta, 8h às 17h', '["baterias","celulares"]'::jsonb, -26.30, -48.85);

UPDATE sugestoes SET status = 'aprovada' WHERE id = '...';
```

Categorias válidas: `baterias`, `computadores`, `celulares`, `eletrodomesticos`.
Os 9 pontos iniciais (Joinville - SC) estão em `api/_lib/seed.js`. Eles só são gravados quando a tabela `pontos` está vazia: se você já publicou uma versão anterior, apague os pontos antigos (`DELETE FROM pontos;`) e acesse o site de novo para recarregar o seed. Confirme horários e endereços antes de apresentar, pois podem mudar.

## LGPD

O e-mail de quem indica é um dado pessoal. Ele é usado só para retorno sobre a sugestão; avise isso no relatório do projeto e apague as sugestões antigas quando não precisar mais delas: `DELETE FROM sugestoes WHERE status <> 'pendente';`.
