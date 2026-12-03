// Interpreta o texto livre de horário dos pontos, por exemplo:
//   "Segunda a quinta, 7h30 às 12h e 13h às 18h\nSexta, 7h30 às 12h"
// Se algum trecho não for reconhecido, devolve null (a interface simplesmente não mostra o selo).

const DIAS = { domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6 };
const SEMANA_EN = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

const normalizar = (texto) =>
  String(texto).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/-feira/g, '');

function paraMinutos(h, m) {
  return Number(h) * 60 + Number(m ?? 0);
}

function diasDoIntervalo(inicio, fim) {
  if (fim === undefined) return [inicio];
  const dias = [inicio];
  for (let d = inicio; d !== fim; ) {
    d = (d + 1) % 7;
    dias.push(d);
  }
  return dias;
}

export function interpretarHorario(texto) {
  const linhas = String(texto ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (linhas.length === 0) return null;

  const regras = [];
  for (const linha of linhas) {
    const m = normalizar(linha).match(/^([a-z]+)(?:\s+a\s+([a-z]+))?\s*,\s*(.+)$/);
    if (!m || !(m[1] in DIAS) || (m[2] !== undefined && !(m[2] in DIAS))) return null;

    const faixas = [...m[3].matchAll(/(\d{1,2})h(\d{2})?\s*(?:as|a|-)\s*(\d{1,2})h(\d{2})?/g)]
      .map((f) => [paraMinutos(f[1], f[2]), paraMinutos(f[3], f[4])]);
    if (faixas.length === 0) return null;

    regras.push({ dias: diasDoIntervalo(DIAS[m[1]], m[2] === undefined ? undefined : DIAS[m[2]]), faixas });
  }
  return regras;
}

// Dia da semana e minutos do dia no horário de Brasília, independente do fuso do visitante.
function partesEmBrasilia(data) {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(data);
  const pegar = (tipo) => partes.find((p) => p.type === tipo)?.value;
  return { dia: SEMANA_EN[pegar('weekday')], minutos: paraMinutos(pegar('hour'), pegar('minute')) };
}

export function formatarHora(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
}

/** @returns {{aberto: boolean, detalhe: string} | null} */
export function statusHorario(texto, agora = new Date()) {
  const regras = interpretarHorario(texto);
  if (!regras) return null;

  const { dia, minutos } = partesEmBrasilia(agora);
  const faixasHoje = regras.filter((r) => r.dias.includes(dia)).flatMap((r) => r.faixas);

  const atual = faixasHoje.find(([ini, fim]) => minutos >= ini && minutos < fim);
  if (atual) return { aberto: true, detalhe: `fecha às ${formatarHora(atual[1])}` };

  const proxima = faixasHoje.filter(([ini]) => ini > minutos).sort((a, b) => a[0] - b[0])[0];
  return { aberto: false, detalhe: proxima ? `abre às ${formatarHora(proxima[0])}` : '' };
}
